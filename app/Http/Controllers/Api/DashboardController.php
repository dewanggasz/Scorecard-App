<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use App\Models\Role;
use App\Models\ScorecardPeriod;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    /**
     * Mengambil data dashboard berdasarkan peran pengguna.
     */
    public function index(Request $request): JsonResponse
    {
        // PERBAIKAN: Ambil user dari request untuk type-hinting yang lebih baik
        $user = $request->user();
        $user->load('role');
        
        // Validasi dan tentukan periode
        $request->validate(['period_id' => 'nullable|exists:scorecard_periods,id']);
        $periodId = $request->input('period_id') ?? ScorecardPeriod::latest('id')->value('id');

        if (!$periodId) {
            return response()->json(['message' => 'No scoring period found.'], 404);
        }

        // Tentukan data yang akan dikirim berdasarkan peran
        if ($user->role->name === 'team-leader') {
            $data = $this->getDataForTeamLeader($user, $periodId);
        } elseif ($user->role->name === 'supervisor') {
            $data = $this->getDataForSupervisor($periodId);
        } else {
            // Agent atau peran lain tidak seharusnya mengakses ini
            return response()->json(['message' => 'Unauthorized for this dashboard.'], 403);
        }

        return response()->json($data);
    }

    /**
     * Mengambil data untuk dashboard Team Leader.
     */
    private function getDataForTeamLeader(User $teamLeader, int $periodId): array
    {
        // Ambil semua agent di bawah TL ini
        $agents = $teamLeader->agents()->with('role')->where('is_active', true)->get();
        $agentIds = $agents->pluck('id');

        // Ambil scorecard untuk agent-agent tersebut pada periode yang dipilih
        $scorecards = FinalScorecard::whereIn('user_id', $agentIds)
            ->where('period_id', $periodId)
            ->get()
            ->keyBy('user_id');

        // Gabungkan data agent dengan scorecard mereka
        $teamPerformance = $agents->map(function ($agent) use ($scorecards) {
            $scorecard = $scorecards->get($agent->id);
            return [
                'id' => $agent->id,
                'name' => $agent->name,
                'role' => $agent->role->name,
                'total_score' => $scorecard ? $scorecard->total_score : null,
                'details' => $scorecard ? $scorecard->details : null,
            ];
        });

        return [
            'team_name' => $teamLeader->name . "'s Team",
            'performance' => $teamPerformance,
        ];
    }

    /**
     * Mengambil data untuk dashboard Supervisor.
     */
    private function getDataForSupervisor(int $periodId): array
    {
        // 1. Ambil data Top 3 Performers
        $topPerformers = FinalScorecard::where('period_id', $periodId)
            ->with(['user' => function ($query) {
                $query->select('id', 'name', 'role_id');
            }, 'user.role'])
            ->orderBy('total_score', 'desc')
            ->limit(3)
            ->get();

        // 2. Ambil data performa yang dikelompokkan per tim
        $teamLeaders = User::whereHas('role', function ($query) {
                $query->where('name', 'team-leader');
            })
            ->where('is_active', true)
            ->with(['agents' => function ($query) {
                $query->where('is_active', true);
            }])
            ->get();

        $teamPerformance = $teamLeaders->map(function ($tl) use ($periodId) {
            $agentIds = $tl->agents->pluck('id');
            
            $averageScore = FinalScorecard::whereIn('user_id', $agentIds)
                ->where('period_id', $periodId)
                ->avg('total_score');

            return [
                'team_leader_id' => $tl->id,
                'team_leader_name' => $tl->name,
                'member_count' => $agentIds->count(),
                'average_score' => $averageScore ? round($averageScore, 2) : null,
            ];
        });

        return [
            'top_performers' => $topPerformers,
            'team_performance' => $teamPerformance,
        ];
    }
}
