<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\ScorecardService; // <-- Panggil service kita
use App\Models\User;
use App\Models\ScorecardPeriod;
use Illuminate\Http\JsonResponse;

class ScorecardCalculationController extends Controller
{
    protected $scorecardService;

    public function __construct(ScorecardService $scorecardService)
    {
        $this->scorecardService = $scorecardService;
    }

    /**
     * Memicu perhitungan scorecard untuk seorang user pada periode tertentu.
     */
    public function calculate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'period_id' => 'required|exists:scorecard_periods,id',
        ]);

        $user = User::find($validated['user_id']);
        $period = ScorecardPeriod::find($validated['period_id']);

        // Panggil service untuk melakukan perhitungan
        $finalScorecard = $this->scorecardService->calculateForUser($user, $period);

        return response()->json([
            'message' => 'Scorecard calculated successfully.',
            'data' => $finalScorecard,
        ]);
    }
}