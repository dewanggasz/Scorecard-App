<?php

namespace Database\Seeders;
use Illuminate\Database\Seeder;
use App\Models\Permission;
use App\Models\Role;
class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'view-team-dashboard', 'manage-users', 'manage-kpi', 'input-scorecard-data'
        ];
        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission]);
        }

        // Berikan hak akses ke Supervisor
        $supervisorRole = Role::where('name', 'supervisor')->first();
        if ($supervisorRole) {
            $supervisorRole->permissions()->sync(Permission::all()->pluck('id'));
        }

        // Berikan hak akses ke Team Leader
        $tlRole = Role::where('name', 'team-leader')->first();
        if ($tlRole) {
            $tlRole->permissions()->sync(Permission::where('name', 'view-team-dashboard')->pluck('id'));
        }
    }
}