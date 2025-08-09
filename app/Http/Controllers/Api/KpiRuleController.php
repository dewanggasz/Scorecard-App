<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KpiRule;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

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

    /**
     * Menyimpan grup KPI baru (biasanya 4 level) ke database.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'role_id' => 'required|exists:roles,id',
            'kpi_name' => [
                'required',
                'string',
                'max:255',
                // Pastikan kombinasi role_id dan kpi_name unik
                Rule::unique('kpi_rules')->where(function ($query) use ($request) {
                    return $query->where('role_id', $request->role_id);
                }),
            ],
            'levels' => 'required|array|size:4',
            'levels.*.description' => 'required|string|max:255',
            'levels.*.score' => 'required|numeric',
        ]);

        foreach ($validated['levels'] as $index => $levelData) {
            KpiRule::create([
                'role_id' => $validated['role_id'],
                'kpi_name' => $validated['kpi_name'],
                'level' => 4 - $index, // Level 4, 3, 2, 1
                'description' => $levelData['description'],
                'score' => $levelData['score'],
            ]);
        }

        return response()->json(['message' => 'New KPI group created successfully.'], 201);
    }

    /**
     * Menghapus semua aturan yang terkait dengan satu nama KPI untuk peran tertentu.
     */
    public function destroyGroup(Role $role, string $kpi_name): JsonResponse
    {
        KpiRule::where('role_id', $role->id)
            ->where('kpi_name', $kpi_name)
            ->delete();

        return response()->json(['message' => 'KPI group deleted successfully.']);
    }
}