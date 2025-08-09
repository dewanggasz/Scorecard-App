<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use App\Models\ScorecardPeriod;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Mengambil data dashboard berdasarkan peran pengguna.
     */
    public function index(Request $request): JsonResponse
    {
        // ========================================================================
        // PERBAIKAN KUNCI DI SINI
        // ========================================================================
        // Daripada hanya mengandalkan $request->user(), kita ambil ulang dari DB
        // untuk memastikan relasi 'role' selalu termuat dengan benar.
        $user = User::with('role')->find($request->user()->id);
        // ========================================================================

        if (!$user || !$user->role) {
            return response()->json(['message' => 'Error: User or role data is incomplete.'], 500);
        }
        
        $request->validate(['period_id' => 'nullable|exists:scorecard_periods,id']);
        $periodId = $request->input('period_id') ?? ScorecardPeriod::latest('id')->value('id');

        if (!$periodId) {
            return response()->json(['message' => 'No scoring period found.'], 404);
        }

        $roleName = $user->role->name;

        if ($roleName === 'team-leader') {
            $data = $this->getDataForTeamLeader($user, $periodId);
        } elseif ($roleName === 'supervisor') {
            $data = $this->getDataForSupervisor($periodId);
        } else {
            $message = "You are not authorized to view this dashboard. Your role is: '{$roleName}'.";
            return response()->json(['message' => $message], 403);
        }

        return response()->json($data);
    }

    /**
     * Mengambil data untuk dashboard Team Leader.
     */
    private function getDataForTeamLeader(User $teamLeader, int $periodId): array
    {
        $agents = $teamLeader->agents()->with('role')->where('is_active', true)->get();
        $agentIds = $agents->pluck('id');

        $scorecards = FinalScorecard::whereIn('user_id', $agentIds)
            ->where('period_id', $periodId)
            ->get()
            ->keyBy('user_id');

        $teamPerformance = $agents->map(function ($agent) use ($scorecards) {
            $scorecard = $scorecards->get($agent->id);
            return [
                'id' => $agent->id,
                'name' => $agent->name,
                'role' => $agent->role ? $agent->role->name : 'No Role Assigned',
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
