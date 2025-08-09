<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class UserPerformanceController extends Controller
{
    use AuthorizesRequests;
    /**
     * Mengambil data performa untuk pengguna tertentu.
     */
    public function show(Request $request, User $user): JsonResponse
    {
        // Otorisasi: Pastikan pengguna yang login berhak melihat data ini.
        // Kita bisa menggunakan Policy yang sudah ada.
        $this->authorize('view', $user);

        // Validasi dan ambil data scorecard untuk periode yang dipilih
        $validated = $request->validate([
            'period_id' => 'sometimes|required|exists:scorecard_periods,id',
        ]);

        $scorecardQuery = FinalScorecard::where('user_id', $user->id)
            ->with('period', 'user'); // Muat relasi periode dan user

        if (isset($validated['period_id'])) {
            $scorecardQuery->where('period_id', $validated['period_id']);
        } else {
            $scorecardQuery->latest('id');
        }

        $currentScorecard = $scorecardQuery->first();

        // Ambil data historis untuk grafik
        $historicalData = FinalScorecard::where('user_id', $user->id)
            ->with('period')
            ->orderBy('period_id', 'desc')
            ->limit(12)
            ->get()
            ->map(function ($scorecard) {
                return [
                    'period' => $scorecard->period->year . '-' . str_pad($scorecard->period->month, 2, '0', STR_PAD_LEFT),
                    'score' => $scorecard->total_score,
                ];
            })
            ->reverse()
            ->values();

        return response()->json([
            'current_scorecard' => $currentScorecard,
            'historical_data' => $historicalData,
        ]);
    }
}
