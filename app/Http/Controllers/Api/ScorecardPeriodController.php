<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ScorecardPeriod;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ScorecardPeriodController extends Controller
{
    /**
     * Menampilkan daftar semua periode.
     */
    public function index(): JsonResponse
    {
        $periods = ScorecardPeriod::orderBy('year', 'desc')->orderBy('month', 'desc')->get();
        return response()->json($periods);
    }

    /**
     * Menyimpan periode baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020',
        ]);

        // Cek duplikasi
        $exists = ScorecardPeriod::where('month', $validated['month'])
            ->where('year', $validated['year'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'This period already exists.'], 422);
        }

        $period = ScorecardPeriod::create($validated);

        return response()->json($period, 201);
    }
}