<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KpiRule;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class KpiRuleController extends Controller
{
    /**
     * Menampilkan semua aturan KPI, dikelompokkan berdasarkan peran.
     */
    public function index(): JsonResponse
    {
        // Ambil semua aturan, muat relasi 'role', dan kelompokkan hasilnya
        $rules = KpiRule::with('role')->get()->groupBy('role.name');

        return response()->json($rules);
    }

    /**
     * Mengupdate sebuah aturan KPI.
     */
    public function update(Request $request, KpiRule $kpiRule): JsonResponse
    {
        $validated = $request->validate([
            'description' => 'sometimes|required|string|max:255',
            'score' => 'sometimes|required|numeric',
        ]);

        $kpiRule->update($validated);

        return response()->json($kpiRule);
    }
}