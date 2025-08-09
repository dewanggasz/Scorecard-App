<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MyPerformanceController extends Controller
{
    /**
     * Mengambil data scorecard untuk pengguna yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        // 1. Ambil data scorecard untuk periode yang dipilih
        $validated = $request->validate([
            'period_id' => 'sometimes|required|exists:scorecard_periods,id',
        ]);

        $scorecardQuery = FinalScorecard::where('user_id', $user->id)
            ->with('period'); // Muat relasi periode

        if (isset($validated['period_id'])) {
            $scorecardQuery->where('period_id', $validated['period_id']);
        } else {
            // Jika tidak ada periode yang dipilih, ambil yang terbaru
            $scorecardQuery->latest('id');
        }

        $currentScorecard = $scorecardQuery->first();

        // 2. Ambil data historis untuk grafik (misalnya, 12 bulan terakhir)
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
            ->reverse() // Balik urutan agar dari terlama ke terbaru
            ->values();


        return response()->json([
            'current_scorecard' => $currentScorecard,
            'historical_data' => $historicalData,
        ]);
    }
}