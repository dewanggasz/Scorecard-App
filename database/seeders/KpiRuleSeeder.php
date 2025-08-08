<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\KpiRule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class KpiRuleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Matikan pengecekan foreign key untuk truncate
        Schema::disableForeignKeyConstraints();
        DB::table('kpi_rules')->truncate();
        Schema::enableForeignKeyConstraints();

        // Ambil ID dari setiap peran
        $agentInboundRole = Role::where('name', 'agent-inbound')->first();
        $agentSurjamRole = Role::where('name', 'agent-surjam')->first();
        $teamLeaderRole = Role::where('name', 'team-leader')->first();

        // =================================================================
        // ATURAN UNTUK AGENT INBOUND
        // =================================================================
        if ($agentInboundRole) {
            $inboundRules = [
                // AHT
                ['kpi_name' => 'AHT', 'level' => 4, 'description' => '<= 300', 'score' => 0.6],
                ['kpi_name' => 'AHT', 'level' => 3, 'description' => '301 - 329', 'score' => 0.4],
                ['kpi_name' => 'AHT', 'level' => 2, 'description' => '330 - 360', 'score' => 0.2],
                ['kpi_name' => 'AHT', 'level' => 1, 'description' => '> 360', 'score' => 0.1],
                // Productivity/Day
                ['kpi_name' => 'Productivity/Day', 'level' => 4, 'description' => '>= 40', 'score' => 0.6],
                ['kpi_name' => 'Productivity/Day', 'level' => 3, 'description' => '30 - 39', 'score' => 0.4],
                ['kpi_name' => 'Productivity/Day', 'level' => 2, 'description' => '20 - 29', 'score' => 0.2],
                ['kpi_name' => 'Productivity/Day', 'level' => 1, 'description' => '< 20', 'score' => 0.1],
                // Utilization
                ['kpi_name' => 'Utilization', 'level' => 4, 'description' => '>= 98%', 'score' => 0.6],
                ['kpi_name' => 'Utilization', 'level' => 3, 'description' => '> 95% - < 98%', 'score' => 0.4],
                ['kpi_name' => 'Utilization', 'level' => 2, 'description' => '95%', 'score' => 0.2],
                ['kpi_name' => 'Utilization', 'level' => 1, 'description' => '< 95%', 'score' => 0.1],
                // Service Level
                ['kpi_name' => 'Service Level', 'level' => 4, 'description' => '>= 96%', 'score' => 0.6],
                ['kpi_name' => 'Service Level', 'level' => 3, 'description' => '95%', 'score' => 0.4],
                ['kpi_name' => 'Service Level', 'level' => 2, 'description' => '94%', 'score' => 0.2],
                ['kpi_name' => 'Service Level', 'level' => 1, 'description' => '< 93%', 'score' => 0.1],
                // Attendance
                ['kpi_name' => 'Attendance', 'level' => 4, 'description' => 'Perfect Attendance', 'score' => 0.6],
                ['kpi_name' => 'Attendance', 'level' => 3, 'description' => 'No sickness with 1 lateness', 'score' => 0.4],
                ['kpi_name' => 'Attendance', 'level' => 2, 'description' => 'Sickness with 1 lateness or sickness without lateness', 'score' => 0.2],
                ['kpi_name' => 'Attendance', 'level' => 1, 'description' => 'Found absenteeism (alpha/permit) or more than 1 lateness', 'score' => 0.1],
                // QA
                ['kpi_name' => 'QA', 'level' => 4, 'description' => '100%', 'score' => 0.4],
                ['kpi_name' => 'QA', 'level' => 3, 'description' => '> 95% - < 100%', 'score' => 0.2],
                ['kpi_name' => 'QA', 'level' => 2, 'description' => '85% - 95%', 'score' => 0.1],
                ['kpi_name' => 'QA', 'level' => 1, 'description' => '< 85%', 'score' => 0.05],
                // Excess
                ['kpi_name' => 'Excess', 'level' => 4, 'description' => 'No excess', 'score' => 0.4],
                ['kpi_name' => 'Excess', 'level' => 3, 'description' => '1 excess <= Rp.10.000', 'score' => 0.2],
                ['kpi_name' => 'Excess', 'level' => 2, 'description' => '1 excess > Rp.10.000 - < Rp.500.000', 'score' => 0.1],
                ['kpi_name' => 'Excess', 'level' => 1, 'description' => 'Found more than 1 excess @ < Rp.500.000 or 1 excess >= Rp.500.000', 'score' => 0.05],
                // Testing Score
                ['kpi_name' => 'Testing Score', 'level' => 4, 'description' => '100', 'score' => 0.2],
                ['kpi_name' => 'Testing Score', 'level' => 3, 'description' => '90 - < 100', 'score' => 0.1],
                ['kpi_name' => 'Testing Score', 'level' => 2, 'description' => '80 - < 90', 'score' => 0.05],
                ['kpi_name' => 'Testing Score', 'level' => 1, 'description' => '< 80', 'score' => 0.02],
            ];

            foreach ($inboundRules as $rule) {
                KpiRule::create(array_merge($rule, ['role_id' => $agentInboundRole->id]));
            }
        }

        // =================================================================
        // ATURAN UNTUK AGENT SURJAM
        // =================================================================
        if ($agentSurjamRole) {
            $surjamRules = [
                // AHT Penginputan Surjam
                ['kpi_name' => 'AHT Penginputan Surjam', 'level' => 4, 'description' => '<= 300', 'score' => 0.4],
                ['kpi_name' => 'AHT Penginputan Surjam', 'level' => 3, 'description' => '301 - 329', 'score' => 0.2],
                ['kpi_name' => 'AHT Penginputan Surjam', 'level' => 2, 'description' => '330 - 360', 'score' => 0.1],
                ['kpi_name' => 'AHT Penginputan Surjam', 'level' => 1, 'description' => '> 360', 'score' => 0.05],
                // AHT Pasien Pulang Show
                ['kpi_name' => 'AHT Pasien Pulang Show', 'level' => 4, 'description' => '<= 1500', 'score' => 0.4],
                ['kpi_name' => 'AHT Pasien Pulang Show', 'level' => 3, 'description' => '1501 - 1800', 'score' => 0.2],
                ['kpi_name' => 'AHT Pasien Pulang Show', 'level' => 2, 'description' => '1801 - 2100', 'score' => 0.1],
                ['kpi_name' => 'AHT Pasien Pulang Show', 'level' => 1, 'description' => '> 2100', 'score' => 0.05],
                // AHT Pasien Pulang Swipe
                ['kpi_name' => 'AHT Pasien Pulang Swipe', 'level' => 4, 'description' => '<= 3000', 'score' => 0.4],
                ['kpi_name' => 'AHT Pasien Pulang Swipe', 'level' => 3, 'description' => '3001 - 3600', 'score' => 0.2],
                ['kpi_name' => 'AHT Pasien Pulang Swipe', 'level' => 2, 'description' => '3601 - 4200', 'score' => 0.1],
                ['kpi_name' => 'AHT Pasien Pulang Swipe', 'level' => 1, 'description' => '> 4200', 'score' => 0.05],
                // Productivity Pulang Swipe
                ['kpi_name' => 'Productivity Pulang Swipe', 'level' => 4, 'description' => '>= 50', 'score' => 0.2],
                ['kpi_name' => 'Productivity Pulang Swipe', 'level' => 3, 'description' => '40 - 49', 'score' => 0.1],
                ['kpi_name' => 'Productivity Pulang Swipe', 'level' => 2, 'description' => '30 - 39', 'score' => 0.05],
                ['kpi_name' => 'Productivity Pulang Swipe', 'level' => 1, 'description' => '< 30', 'score' => 0.02],
                // Productivity Pulang Show
                ['kpi_name' => 'Productivity Pulang Show', 'level' => 4, 'description' => '>= 90', 'score' => 0.2],
                ['kpi_name' => 'Productivity Pulang Show', 'level' => 3, 'description' => '80 - 89', 'score' => 0.1],
                ['kpi_name' => 'Productivity Pulang Show', 'level' => 2, 'description' => '70 - 79', 'score' => 0.05],
                ['kpi_name' => 'Productivity Pulang Show', 'level' => 1, 'description' => '< 70', 'score' => 0.02],
                // Productivity Surjam
                ['kpi_name' => 'Productivity Surjam', 'level' => 4, 'description' => '>= 300', 'score' => 0.4],
                ['kpi_name' => 'Productivity Surjam', 'level' => 3, 'description' => '250 - 299', 'score' => 0.2],
                ['kpi_name' => 'Productivity Surjam', 'level' => 2, 'description' => '200 - 249', 'score' => 0.1],
                ['kpi_name' => 'Productivity Surjam', 'level' => 1, 'description' => '< 200', 'score' => 0.05],
                // Reject
                ['kpi_name' => 'Reject', 'level' => 4, 'description' => '<= 3', 'score' => 0.4],
                ['kpi_name' => 'Reject', 'level' => 3, 'description' => '4', 'score' => 0.2],
                ['kpi_name' => 'Reject', 'level' => 2, 'description' => '5', 'score' => 0.1],
                ['kpi_name' => 'Reject', 'level' => 1, 'description' => '> 5', 'score' => 0.05],
                // Kesalahan Perhitungan
                ['kpi_name' => 'Kesalahan Perhitungan', 'level' => 4, 'description' => '0', 'score' => 0.4],
                ['kpi_name' => 'Kesalahan Perhitungan', 'level' => 3, 'description' => '1', 'score' => 0.2],
                ['kpi_name' => 'Kesalahan Perhitungan', 'level' => 2, 'description' => '2', 'score' => 0.1],
                ['kpi_name' => 'Kesalahan Perhitungan', 'level' => 1, 'description' => '> 2', 'score' => 0.05],
                // QA
                ['kpi_name' => 'QA', 'level' => 4, 'description' => '>= 90%', 'score' => 0.4],
                ['kpi_name' => 'QA', 'level' => 3, 'description' => '> 85% - < 90%', 'score' => 0.2],
                ['kpi_name' => 'QA', 'level' => 2, 'description' => '80% - 85%', 'score' => 0.1],
                ['kpi_name' => 'QA', 'level' => 1, 'description' => '< 80%', 'score' => 0.05],
                // Attendance
                ['kpi_name' => 'Attendance', 'level' => 4, 'description' => 'Perfect Attendance', 'score' => 0.4],
                ['kpi_name' => 'Attendance', 'level' => 3, 'description' => 'No sickness with 1 lateness', 'score' => 0.2],
                ['kpi_name' => 'Attendance', 'level' => 2, 'description' => 'Sickness with 1 lateness or sickness without lateness', 'score' => 0.1],
                ['kpi_name' => 'Attendance', 'level' => 1, 'description' => 'Found absenteeism (alpha/permit) or more than 1 lateness', 'score' => 0.05],
                // Excess
                ['kpi_name' => 'Excess', 'level' => 4, 'description' => '0', 'score' => 0.2],
                ['kpi_name' => 'Excess', 'level' => 3, 'description' => '1', 'score' => 0.1],
                ['kpi_name' => 'Excess', 'level' => 2, 'description' => '2', 'score' => 0.05],
                ['kpi_name' => 'Excess', 'level' => 1, 'description' => '> 2', 'score' => 0.02],
                // Testing Score
                ['kpi_name' => 'Testing Score', 'level' => 4, 'description' => '100', 'score' => 0.2],
                ['kpi_name' => 'Testing Score', 'level' => 3, 'description' => '90 - < 100', 'score' => 0.1],
                ['kpi_name' => 'Testing Score', 'level' => 2, 'description' => '80 - < 90', 'score' => 0.05],
                ['kpi_name' => 'Testing Score', 'level' => 1, 'description' => '< 80', 'score' => 0.02],
            ];
            foreach ($surjamRules as $rule) {
                KpiRule::create(array_merge($rule, ['role_id' => $agentSurjamRole->id]));
            }
        }

        // =================================================================
        // ATURAN UNTUK TEAM LEADER
        // =================================================================
        if ($teamLeaderRole) {
            $tlRules = [
                // Average Scorecard Team
                ['kpi_name' => 'Average Scorecard Team', 'level' => 4, 'description' => '4', 'score' => 2.0],
                ['kpi_name' => 'Average Scorecard Team', 'level' => 3, 'description' => '3 - < 4', 'score' => 1.4],
                ['kpi_name' => 'Average Scorecard Team', 'level' => 2, 'description' => '2 - < 3', 'score' => 0.8],
                ['kpi_name' => 'Average Scorecard Team', 'level' => 1, 'description' => '< 2', 'score' => 0.2],
                // Attendance
                ['kpi_name' => 'Attendance', 'level' => 4, 'description' => 'Perfect Attendance', 'score' => 0.6],
                ['kpi_name' => 'Attendance', 'level' => 3, 'description' => 'No sickness with 1 lateness', 'score' => 0.4],
                ['kpi_name' => 'Attendance', 'level' => 2, 'description' => 'Sickness with 1 lateness or sickness without lateness', 'score' => 0.2],
                ['kpi_name' => 'Attendance', 'level' => 1, 'description' => 'Found absenteeism (alpha/permit) or more than 1 lateness', 'score' => 0.1],
                // Turnover
                ['kpi_name' => 'Turnover', 'level' => 4, 'description' => '0', 'score' => 0.6],
                ['kpi_name' => 'Turnover', 'level' => 3, 'description' => '1', 'score' => 0.4],
                ['kpi_name' => 'Turnover', 'level' => 2, 'description' => '2', 'score' => 0.2],
                ['kpi_name' => 'Turnover', 'level' => 1, 'description' => '> 2', 'score' => 0.1],
                // Attitude
                ['kpi_name' => 'Attitude', 'level' => 4, 'description' => 'Good', 'score' => 0.4],
                ['kpi_name' => 'Attitude', 'level' => 3, 'description' => 'Fair', 'score' => 0.2],
                ['kpi_name' => 'Attitude', 'level' => 2, 'description' => 'Poor', 'score' => 0.1],
                ['kpi_name' => 'Attitude', 'level' => 1, 'description' => 'Bad', 'score' => 0.05],
                // Testing Score
                ['kpi_name' => 'Testing Score', 'level' => 4, 'description' => '100', 'score' => 0.4],
                ['kpi_name' => 'Testing Score', 'level' => 3, 'description' => '90 - < 100', 'score' => 0.2],
                ['kpi_name' => 'Testing Score', 'level' => 2, 'description' => '80 - < 90', 'score' => 0.1],
                ['kpi_name' => 'Testing Score', 'level' => 1, 'description' => '< 80', 'score' => 0.05],
            ];
            foreach ($tlRules as $rule) {
                KpiRule::create(array_merge($rule, ['role_id' => $teamLeaderRole->id]));
            }
        }
    }
}
