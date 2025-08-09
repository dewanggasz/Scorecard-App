<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ChartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user()->load('role');
        $roleName = $user->role->name;

        $data = [];

        // Chart untuk Supervisor & QA/Trainer
        if (in_array($roleName, ['supervisor', 'qa-trainer'])) {
            $data['team_comparison'] = $this->getTeamComparisonData();
            $data['monthly_trend'] = $this->getMonthlyTrendData();
        }

        // PERBAIKAN 1: Tambahkan chart khusus untuk Team Leader
        if ($roleName === 'team-leader') {
            $data['team_monthly_trend'] = $this->getTeamMonthlyTrendData($user);
        }

        // Chart khusus Supervisor
        if ($roleName === 'supervisor') {
            $data['manager_performance'] = $this->getManagerPerformanceData();
        }

        // Chart khusus QA/Trainer
        if ($roleName === 'qa-trainer') {
            $data['qa_trend'] = $this->getQaTrendData();
        }

        return response()->json($data);
    }

    private function getTeamComparisonData()
    {
        return User::whereHas('role', fn($q) => $q->where('name', 'team-leader'))
            ->with(['agents.role', 'agents.finalScorecards'])
            ->get()
            ->map(function ($tl) {
                $validAgents = $tl->agents->filter(fn($agent) => $agent->role);
                $inboundScores = $validAgents->where('role.name', 'agent-inbound')->pluck('finalScorecards.*.total_score')->flatten()->filter();
                $surjamScores = $validAgents->where('role.name', 'agent-surjam')->pluck('finalScorecards.*.total_score')->flatten()->filter();

                return [
                    'team_leader_name' => $tl->name,
                    'inbound_avg' => $inboundScores->isNotEmpty() ? round($inboundScores->avg(), 2) : 0,
                    'surjam_avg' => $surjamScores->isNotEmpty() ? round($surjamScores->avg(), 2) : 0,
                ];
            });
    }

    private function getMonthlyTrendData()
    {
        return FinalScorecard::select(
                'periods.year', 'periods.month', DB::raw('AVG(total_score) as average_score')
            )
            ->join('scorecard_periods as periods', 'final_scorecards.period_id', '=', 'periods.id')
            ->groupBy('periods.year', 'periods.month')->orderBy('periods.year', 'asc')->orderBy('periods.month', 'asc')->limit(12)->get()
            ->map(function ($item) {
                $monthStr = $item->year . '-' . str_pad($item->month, 2, '0', STR_PAD_LEFT);
                return ['month' => $monthStr, 'average_score' => round($item->average_score, 2)];
            });
    }

    private function getManagerPerformanceData()
    {
        return User::whereHas('role', fn($q) => $q->whereIn('name', ['team-leader', 'qa-trainer']))
            ->with(['finalScorecards' => fn($q) => $q->latest('period_id')->limit(1)])
            ->get()
            ->map(fn($manager) => ['name' => $manager->name, 'score' => $manager->finalScorecards->first()->total_score ?? 0]);
    }

    /**
     * (BARU) Mengambil data tren skor rata-rata bulanan untuk tim seorang TL.
     */
    private function getTeamMonthlyTrendData(User $teamLeader)
    {
        $agentIds = $teamLeader->agents()->pluck('id');
        if ($agentIds->isEmpty()) {
            return [];
        }

        return FinalScorecard::select(
                'periods.year', 'periods.month', DB::raw('AVG(total_score) as average_score')
            )
            ->join('scorecard_periods as periods', 'final_scorecards.period_id', '=', 'periods.id')
            ->whereIn('user_id', $agentIds)
            ->groupBy('periods.year', 'periods.month')->orderBy('periods.year', 'asc')->orderBy('periods.month', 'asc')->limit(12)->get()
            ->map(function ($item) {
                $monthStr = $item->year . '-' . str_pad($item->month, 2, '0', STR_PAD_LEFT);
                return ['month' => $monthStr, 'average_score' => round($item->average_score, 2)];
            });
    }

    /**
     * PERBAIKAN 2: Implementasi query untuk mengambil data tren QA.
     */
    private function getQaTrendData()
    {
        $data = DB::table('raw_data_entries as raw')
            ->join('users', 'raw.user_id', '=', 'users.id')
            ->join('scorecard_periods as periods', 'raw.period_id', '=', 'periods.id')
            ->where('raw.kpi_name', 'QA')
            ->select(
                'users.name as user_name',
                DB::raw("CONCAT(periods.year, '-', LPAD(periods.month, 2, '0')) as month"),
                'raw.value as qa_score'
            )
            ->orderBy('month', 'asc')
            ->get();

        // Olah data agar siap digunakan oleh chart di frontend
        $pivotedData = [];
        $users = $data->pluck('user_name')->unique()->values();
        
        $data->groupBy('month')->each(function ($monthData, $month) use (&$pivotedData, $users) {
            $monthEntry = ['month' => $month];
            foreach ($users as $user) {
                $score = $monthData->firstWhere('user_name', $user);
                $monthEntry[$user] = $score ? (float)$score->qa_score : null;
            }
            $pivotedData[] = $monthEntry;
        });

        return [
            'users' => $users,
            'trend' => $pivotedData,
        ];
    }
}
