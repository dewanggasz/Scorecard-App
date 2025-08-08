<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use Illuminate\Support\Facades\Schema; // <-- Tambahkan ini

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Matikan pengecekan foreign key
        Schema::disableForeignKeyConstraints();

        // 2. Kosongkan tabel
        Role::truncate();

        // 3. Nyalakan kembali pengecekan foreign key
        Schema::enableForeignKeyConstraints();

        $roles = [
            ['name' => 'supervisor', 'description' => 'Memiliki akses penuh ke semua fitur.'],
            ['name' => 'team-leader', 'description' => 'Mengelola tim agent dan melihat performa mereka.'],
            ['name' => 'agent-inbound', 'description' => 'Agent yang menangani panggilan masuk.'],
            ['name' => 'agent-surjam', 'description' => 'Agent yang menangani proses surjam.'],
            ['name' => 'qa-trainer', 'description' => 'Bertanggung jawab atas kualitas dan pelatihan.'],
        ];

        // Masukkan data ke dalam tabel
        foreach ($roles as $role) {
            Role::create($role);
        }
    }
}