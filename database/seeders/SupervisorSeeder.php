<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SupervisorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Cari role 'supervisor'
        $supervisorRole = Role::where('name', 'supervisor')->first();

        // Jika role supervisor ada, buat user baru
        if ($supervisorRole) {
            User::create([
                'unique_id' => 'SPV-' . Str::random(6),
                'name' => 'Admin Supervisor',
                'email' => 'supervisor@app.com',
                'password' => Hash::make('password'), // Ganti dengan password yang aman
                'role_id' => $supervisorRole->id,
                'join_date' => now(),
                'is_active' => true,
            ]);
        }
    }
}