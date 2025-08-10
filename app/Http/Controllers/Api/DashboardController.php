<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use App\Models\User;
use App\Models\ScorecardPeriod;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user()->load('role');
        if (!$user->role) {
            return response()->json(['message' => 'Error: User role not found.'], 500);
        }

        $request->validate([
            'period_id' => 'nullable|exists:scorecard_periods,id',
            'role_id' => 'nullable|exists:roles,id',
            'team_leader_id' => 'nullable|exists:users,id',
        ]);

        $periodId = $request->input('period_id') ?? ScorecardPeriod::latest('id')->value('id');
        if (!$periodId) {
            return response()->json(['message' => 'No scoring period found.'], 404);
        }

        $roleName = $user->role->name;
        
        // Tentukan lingkup pengguna awal berdasarkan peran yang login
        $userQuery = User::query();
        if (in_array($roleName, ['supervisor', 'qa-trainer'])) {
            // SPV & QA bisa melihat semua user (kecuali diri mereka sendiri dan SPV lain)
            $userQuery->where('id', '!=', $user->id)
                      ->whereHas('role', fn($q) => $q->where('name', '!=', 'supervisor'));
        } elseif ($roleName === 'team-leader') {
            // TL hanya bisa melihat agent di bawahnya
            $userQuery->where('team_leader_id', $user->id);
        }

        // Terapkan filter dari frontend
        if ($request->filled('role_id')) {
            $userQuery->where('role_id', $request->role_id);
        }
        if ($request->filled('team_leader_id') && in_array($roleName, ['supervisor', 'qa-trainer'])) {
            $userQuery->where('team_leader_id', $request->team_leader_id);
        }

        $visibleUserIds = $userQuery->pluck('id');

        // Ambil data performa lengkap untuk tabel
        $allUsersPerformance = $this->getDetailedPerformance($visibleUserIds, $periodId);

        // Ambil data Top 3 Performers berdasarkan lingkup pengguna
        $topInbound = $this->getTopPerformers($visibleUserIds, $periodId, 'agent-inbound');
        $topSurjam = $this->getTopPerformers($visibleUserIds, $periodId, 'agent-surjam');
        
        return response()->json([
            'all_users_performance' => $allUsersPerformance,
            'top_performers' => [
                'inbound' => $topInbound,
                'surjam' => $topSurjam,
            ],
        ]);
    }

    private function getDetailedPerformance($userIds, $periodId)
    {
        $users = User::with(['role', 'teamLeader'])->whereIn('id', $userIds)->get();
        $scorecards = FinalScorecard::whereIn('user_id', $userIds)
            ->where('period_id', $periodId)
            ->get()->keyBy('user_id');

        return $users->map(function ($user) use ($scorecards) {
            $scorecard = $scorecards->get($user->id);
            return [
                'id' => $user->id,
                'name' => $user->name,
                'unique_id' => $user->unique_id,
                'role' => $user->role,
                'team_leader_name' => $user->teamLeader->name ?? 'N/A',
                'total_score' => $scorecard ? $scorecard->total_score : null,
                'scorecard_details' => $scorecard ? $scorecard->details : null,
            ];
        });
    }

    private function getTopPerformers($userIds, $periodId, $roleName)
    {
        return FinalScorecard::where('period_id', $periodId)
            ->whereIn('user_id', $userIds)
            ->whereHas('user.role', fn($q) => $q->where('name', $roleName))
            ->with('user:id,name')
            ->orderBy('total_score', 'desc')
            ->limit(3)
            ->get();
    }
}
