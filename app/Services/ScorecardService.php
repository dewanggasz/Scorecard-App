<?php

namespace App\Services;

use App\Models\User;
use App\Models\ScorecardPeriod;
use App\Models\RawDataEntry;
use App\Models\KpiRule;
use App\Models\FinalScorecard;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

class ScorecardService
{
    /**
     * Fungsi utama untuk menghitung scorecard seorang user pada periode tertentu.
     */
    public function calculateForUser(User $user, ScorecardPeriod $period): FinalScorecard
    {
        // 1. Ambil semua data mentah dan aturan KPI yang relevan
        $rawData = $this->getRawDataForUser($user, $period);
        $kpiRules = $this->getKpiRulesForRole($user->role);

        $totalScore = 0;
        $scoreDetails = [];

        // 2. Loop melalui setiap aturan KPI untuk peran pengguna
        foreach ($kpiRules as $kpiName => $rules) {
            // Ambil nilai mentah untuk KPI saat ini
            $rawValue = $rawData->get($kpiName);
            $kpiScore = 0;

            if (!is_null($rawValue)) {
                // 3. Cari skor yang sesuai berdasarkan nilai mentah dan aturan
                $kpiScore = $this->findScore($rawValue, $rules);
            }

            // Simpan detail perhitungan
            $scoreDetails[$kpiName] = [
                'value' => $rawValue,
                'score' => $kpiScore,
            ];

            // Tambahkan ke total skor
            $totalScore += $kpiScore;
        }

        // 4. Simpan hasil akhir ke database
        return FinalScorecard::updateOrCreate(
            [
                'user_id' => $user->id,
                'period_id' => $period->id,
            ],
            [
                'total_score' => $totalScore,
                'details' => $scoreDetails,
            ]
        );
    }

    /**
     * Mengambil data mentah dari database.
     */
    private function getRawDataForUser(User $user, ScorecardPeriod $period): Collection
    {
        return RawDataEntry::where('user_id', $user->id)
            ->where('period_id', $period->id)
            ->pluck('value', 'kpi_name'); // Hasilnya: ['AHT' => '295', 'QA' => '0.95']
    }

    /**
     * Mengambil aturan KPI dari database.
     */
    private function getKpiRulesForRole($role): Collection
    {
        return KpiRule::where('role_id', $role->id)
            ->get()
            ->groupBy('kpi_name'); // Hasilnya: ['AHT' => [aturan1, aturan2, ...]]
    }

    /**
     * Mencari skor yang cocok berdasarkan nilai dan serangkaian aturan.
     * Ini adalah inti dari mesin kalkulasi.
     */
    private function findScore($value, Collection $rules): float
    {
        // Coba konversi nilai ke angka jika memungkinkan
        $numericValue = is_numeric($value) ? (float) $value : null;

        foreach ($rules->sortByDesc('level') as $rule) {
            $condition = $rule->description;

            // Jika kondisinya berbasis teks (e.g., "Perfect Attendance")
            if (is_null($numericValue)) {
                if (strtolower($value) === strtolower($condition)) {
                    return (float) $rule->score;
                }
                continue;
            }

            // Jika kondisinya berbasis angka
            // Membersihkan kondisi dari karakter spasi dan persen
            $condition = str_replace([' ', '%'], '', $condition);

            // Logika untuk rentang (e.g., "30-39" atau "85-95")
            if (strpos($condition, '-') !== false) {
                [$min, $max] = explode('-', $condition);
                if ($numericValue >= (float) $min && $numericValue <= (float) $max) {
                    return (float) $rule->score;
                }
            }
            // Logika untuk perbandingan (e.g., ">=40", "<20", "<=300")
            elseif (preg_match('/(>=|<=|>|<)(\d+\.?\d*)/', $condition, $matches)) {
                $operator = $matches[1];
                $limit = (float) $matches[2];

                switch ($operator) {
                    case '>=': if ($numericValue >= $limit) return (float) $rule->score; break;
                    case '<=': if ($numericValue <= $limit) return (float) $rule->score; break;
                    case '>':  if ($numericValue > $limit)  return (float) $rule->score; break;
                    case '<':  if ($numericValue < $limit)  return (float) $rule->score; break;
                }
            }
            // Logika untuk angka pasti (e.g., "100")
            elseif (is_numeric($condition)) {
                if ($numericValue == (float) $condition) {
                    return (float) $rule->score;
                }
            }
        }

        return 0.0; // Jika tidak ada aturan yang cocok
    }
}
