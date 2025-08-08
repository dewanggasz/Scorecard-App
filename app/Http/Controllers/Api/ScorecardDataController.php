<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RawDataEntry;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ScorecardDataController extends Controller
{
    /**
     * Menyimpan atau mengupdate sekumpulan data mentah scorecard untuk seorang user.
     */
    public function store(Request $request): JsonResponse
    {
        // 1. Validasi input utama
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'period_id' => 'required|exists:scorecard_periods,id',
            'data' => 'required|array', // Memastikan 'data' adalah sebuah objek/array
        ]);

        $dataEntries = $validated['data'];

        // 2. Gunakan transaction untuk memastikan semua data berhasil disimpan atau tidak sama sekali
        DB::transaction(function () use ($dataEntries, $validated) {
            // 3. Loop melalui setiap data KPI yang dikirim
            foreach ($dataEntries as $kpiName => $value) {
                // Jika value tidak kosong atau null, baru proses
                if (!is_null($value) && $value !== '') {
                    RawDataEntry::updateOrCreate(
                        [
                            // Kunci unik untuk mencari data
                            'user_id'   => $validated['user_id'],
                            'period_id' => $validated['period_id'],
                            'kpi_name'  => $kpiName,
                        ],
                        [
                            // Nilai yang akan di-update atau dibuat
                            'value' => $value,
                        ]
                    );
                }
            }
        });

        // 4. Kirim response sukses
        return response()->json([
            'message' => 'Scorecard raw data has been saved successfully.'
        ], 201); // 201 = Created
    }
}