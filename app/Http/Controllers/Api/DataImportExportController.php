<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Services\ScorecardService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use League\Csv\Reader;
use League\Csv\Statement;
use League\Csv\Writer;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DataImportExportController extends Controller
{
    protected $scorecardService;

    public function __construct(ScorecardService $scorecardService)
    {
        $this->scorecardService = $scorecardService;
    }

    /**
     * Mengimpor data scorecard dari file CSV.
     */
    public function importScorecard(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'period_id' => 'required|exists:scorecard_periods,id',
            'role_id'   => 'required|exists:roles,id', // <-- Tambahkan validasi ini
            'csv_file'  => 'required|file|mimes:csv,txt',
        ]);

        $file = $request->file('csv_file');
        $csv = Reader::createFromPath($file->getPathname(), 'r');
        $csv->setHeaderOffset(0);

        $records = Statement::create()->process($csv);
        $processedCount = 0;
        $failedCount = 0;
        $errors = [];
        $affectedUserIds = [];

        foreach ($records as $record) {
            $user = User::where('unique_id', $record['unique_id'])->first();

            // Pengecekan 1: Apakah user ditemukan?
            if (!$user) {
                $failedCount++;
                $errors[] = "Baris " . ($processedCount + $failedCount) . ": ID Karyawan '{$record['unique_id']}' tidak ditemukan.";
                continue;
            }

            // PERBAIKAN: Pengecekan 2: Apakah peran user cocok dengan yang dipilih?
            if ($user->role_id != $validated['role_id']) {
                $failedCount++;
                $errors[] = "Baris " . ($processedCount + $failedCount) . ": Peran pengguna '{$user->name}' tidak cocok dengan peran yang dipilih untuk diimpor.";
                continue;
            }

            $dataToInsert = collect($record)->except('unique_id')->all();
            
            app('db')->transaction(function () use ($dataToInsert, $user, $validated) {
                foreach ($dataToInsert as $kpiName => $value) {
                    if (!is_null($value) && $value !== '') {
                        \App\Models\RawDataEntry::updateOrCreate(
                            ['user_id' => $user->id, 'period_id' => $validated['period_id'], 'kpi_name' => $kpiName],
                            ['value' => $value]
                        );
                    }
                }
            });

            $affectedUserIds[] = $user->id;
            $processedCount++;
        }

        // ... (logika kalkulasi tidak berubah)

        return response()->json([
            'message' => "Impor selesai. {$processedCount} baris berhasil diproses, {$failedCount} gagal.",
            'errors' => $errors,
        ]);
    }

    /**
     * Mengekspor daftar pengguna ke file CSV.
     */
    public function exportUsers(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'role_id' => 'required|exists:roles,id',
        ]);

        $role = Role::find($validated['role_id']);
        $users = User::where('role_id', $validated['role_id'])->where('is_active', true)->get();

        $csv = Writer::createFromFileObject(new \SplTempFileObject());
        $csv->insertOne(['ID Karyawan', 'Nama']);

        foreach ($users as $user) {
            $csv->insertOne([$user->unique_id, $user->name]);
        }
        
        $fileName = "export-users-{$role->name}-" . date('Y-m-d') . ".csv";

        return response()->streamDownload(function () use ($csv) {
            echo $csv->toString();
        }, $fileName);
    }
}
