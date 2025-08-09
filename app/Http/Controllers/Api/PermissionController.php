<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PermissionController extends Controller
{
    /**
     * Mengambil daftar semua hak akses.
     */
    public function index(): JsonResponse
    {
        return response()->json(Permission::all());
    }

    /**
     * Mengambil semua peran beserta hak akses yang mereka miliki.
     */
    public function rolesWithPermissions(): JsonResponse
    {
        $roles = Role::with('permissions')->get();
        return response()->json($roles);
    }

    /**
     * Menyinkronkan hak akses untuk sebuah peran.
     */
    public function syncPermissions(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'role_id' => 'required|exists:roles,id',
            'permissions' => 'required|array',
            'permissions.*' => 'exists:permissions,id', // Pastikan semua ID permission valid
        ]);

        $role = Role::find($validated['role_id']);
        $role->permissions()->sync($validated['permissions']);

        return response()->json(['message' => 'Permissions updated successfully.']);
    }
}
