<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response; // <-- TAMBAHKAN BARIS INI

class UserController extends Controller
{
    /**
     * Menampilkan daftar semua user.
     */
    public function index(): JsonResponse
    {
        // Ambil semua user beserta relasi 'role'-nya
        $users = User::with('role')->latest()->paginate(10);
        return response()->json($users);
    }

    /**
     * Menyimpan user baru ke database.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'join_date' => 'required|date',
            'team_leader_id' => 'nullable|exists:users,id',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role_id' => $validated['role_id'],
            'join_date' => $validated['join_date'],
            'team_leader_id' => $validated['team_leader_id'] ?? null,
            'unique_id' => Str::upper(Str::random(8)), // Generate unique_id
        ]);

        return response()->json($user->load('role'), 201); // 201 = Created
    }

    /**
     * Menampilkan detail satu user.
     */
    public function show(User $user): JsonResponse
    {
        // Muat relasi role dan teamLeader
        return response()->json($user->load('role', 'teamLeader'));
    }

    /**
     * Mengupdate data user.
     */
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'role_id' => 'sometimes|required|exists:roles,id',
            'join_date' => 'sometimes|required|date',
            'team_leader_id' => 'nullable|exists:users,id',
            'is_active' => 'sometimes|required|boolean',
        ]);

        $user->update($validated);

        // Update password jika ada di request
        if ($request->has('password') && $request->password) {
            $request->validate(['password' => 'string|min:8']);
            $user->update(['password' => Hash::make($request->password)]);
        }

        return response()->json($user->load('role'));
    }

    /**
     * Menghapus user (sebenarnya menonaktifkan).
     */
    public function destroy(User $user): Response // <-- Peringatan ada di sini
    {
        // Kita tidak benar-benar menghapus, hanya menonaktifkan
        $user->update(['is_active' => false]);

        return response()->noContent(); // 204 = No Content
    }
}