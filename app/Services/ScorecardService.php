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
        $rawData = $this->getRawDataForUser($user, $period);
        $kpiRules = $this->getKpiRulesForRole($user->role);

        $totalScore = 0;
        $scoreDetails = [];

        foreach ($kpiRules as $kpiName => $rules) {
            $rawValue = $rawData->get($kpiName);
            $kpiScore = 0;

            if (!is_null($rawValue)) {
                $kpiScore = $this->findScore($rawValue, $rules);
            }

            $scoreDetails[$kpiName] = [
                'value' => $rawValue,
                'score' => $kpiScore,
            ];
            $totalScore += $kpiScore;
        }

        return FinalScorecard::updateOrCreate(
            ['user_id' => $user->id, 'period_id' => $period->id],
            ['total_score' => $totalScore, 'details' => $scoreDetails]
        );
    }

    private function getRawDataForUser(User $user, ScorecardPeriod $period): Collection
    {
        return RawDataEntry::where('user_id', $user->id)
            ->where('period_id', $period->id)
            ->pluck('value', 'kpi_name');
    }

    private function getKpiRulesForRole($role): Collection
    {
        return KpiRule::where('role_id', $role->id)
            ->get()
            ->groupBy('kpi_name');
    }

    /**
     * Mencari skor yang cocok berdasarkan nilai dan serangkaian aturan.
     */
    /**
     * Mencari skor yang cocok berdasarkan nilai dan serangkaian aturan.
     */
    private function findScore($value, Collection $rules): float
    {
        // ==========================================================
        // PERUBAHAN 1: Konversi AHT dari format HH:MM:SS ke detik
        // ==========================================================
        // Cek jika nama KPI mengandung 'AHT' dan format nilainya adalah waktu
        if (str_contains($rules->first()->kpi_name, 'AHT') && preg_match('/^\d{1,2}:\d{2}:\d{2}$/', $value)) {
            $parts = explode(':', $value);
            // Konversi jam, menit, detik ke total detik
            $seconds = ($parts[0] * 3600) + ($parts[1] * 60) + $parts[2];
            $value = (string)$seconds; // Ganti nilai asli dengan total detik
        }

        $numericValue = is_numeric($value) ? (float) $value : null;

        foreach ($rules->sortByDesc('level') as $rule) {
            $conditionText = $rule->description;

            // Logika untuk nilai berbasis teks (tidak berubah)
            if (is_null($numericValue)) {
                if (strtolower($value) === strtolower($conditionText)) {
                    return (float) $rule->score;
                }
                continue;
            }

            // Logika untuk nilai berbasis angka
            $cleanCondition = str_replace([' ', '%'], '', $conditionText);

            // Logika untuk rentang (e.g., "30-39") (tidak berubah)
            if (strpos($cleanCondition, '-') !== false) {
                [$min, $max] = explode('-', $cleanCondition);
                if ($numericValue >= (float) $min && $numericValue <= (float) $max) {
                    return (float) $rule->score;
                }
            }
            // Logika untuk perbandingan (e.g., ">=40", "<20")
            elseif (preg_match('/(>=|<=|>|<)(\d+\.?\d*)/', $cleanCondition, $matches)) {
                $operator = $matches[1];
                $limit = (float) $matches[2];

                // ==========================================================
                // PERUBAHAN 2: Hapus pembagian 100 untuk persentase
                // Ini akan membandingkan angka secara langsung (misal: 95 dengan 94)
                // ==========================================================
                // if (strpos($conditionText, '%') !== false) {
                //     $limit /= 100;
                // }

                switch ($operator) {
                    case '>=': if ($numericValue >= $limit) return (float) $rule->score; break;
                    case '<=': if ($numericValue <= $limit) return (float) $rule->score; break;
                    case '>':  if ($numericValue > $limit)  return (float) $rule->score; break;
                    case '<':  if ($numericValue < $limit)  return (float) $rule->score; break;
                }
            }
            // Logika untuk angka pasti (e.g., "100") (tidak berubah)
            elseif (is_numeric($cleanCondition)) {
                if ($numericValue == (float) $cleanCondition) {
                    return (float) $rule->score;
                }
            }
        }

        return 0.0;
    }
}