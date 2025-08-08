<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;

class SupervisorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $supervisorRole = Role::where('name', 'supervisor')->first();

        if ($supervisorRole) {
            // Hapus user supervisor lama jika ada untuk menghindari error unique
            User::where('email', 'supervisor@app.com')->delete();

            User::create([
                // PERUBAHAN: Generate 6 digit angka acak
                'unique_id' => mt_rand(100000, 999999),
                'name' => 'Admin Supervisor',
                'email' => 'supervisor@app.com',
                'password' => Hash::make('password'),
                'role_id' => $supervisorRole->id,
                'join_date' => now(),
                'is_active' => true,
            ]);
        }
    }
}