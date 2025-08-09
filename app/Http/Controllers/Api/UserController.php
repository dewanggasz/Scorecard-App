<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class UserController extends Controller
{
    /**
     * Menampilkan daftar semua user, dengan filter status aktif.
     */
    public function index(Request $request): JsonResponse
    {
        $query = User::with('role');

        // Filter berdasarkan peran jika ada
        if ($request->has('role')) {
            $query->whereHas('role', function ($q) use ($request) {
                $q->where('name', $request->role);
            });
        }

        // Defaultnya akan mengambil user yang aktif (true)
        $isActive = filter_var($request->query('is_active', true), FILTER_VALIDATE_BOOLEAN);
        $query->where('is_active', $isActive);

        $users = $query->latest()->paginate(15);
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
            // PERUBAHAN: Generate 6 digit angka acak
            'unique_id' => mt_rand(100000, 999999),
        ]);

        return response()->json($user->load('role'), 201);
    }

    /**
     * Menampilkan detail satu user.
     */
    public function show(User $user): JsonResponse
    {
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
            // PERUBAHAN: Izinkan update unique_id
            'unique_id' => ['sometimes', 'required', 'string', Rule::unique('users')->ignore($user->id)],
            'role_id' => 'sometimes|required|exists:roles,id',
            'join_date' => 'sometimes|required|date',
            'team_leader_id' => 'nullable|exists:users,id',
            'is_active' => 'sometimes|required|boolean',
        ]);

        $user->update($validated);

        if ($request->has('password') && $request->password) {
            $request->validate(['password' => 'string|min:8']);
            $user->update(['password' => Hash::make($request->password)]);
        }

        return response()->json($user->load('role'));
    }

    /**
     * Menonaktifkan seorang user.
     */
    public function destroy(User $user): Response
    {
        $user->update(['is_active' => false]);
        return response()->noContent();
    }

    /**
     * (BARU) Mengaktifkan kembali seorang user.
     */
    public function restore(User $user): JsonResponse
    {
        $user->update(['is_active' => true]);
        return response()->json(['message' => 'User has been reactivated.']);
    }

    /**
     * (BARU) Menghapus user secara permanen.
     */
    public function forceDelete(User $user): Response
    {
        $user->delete(); // Ini akan menghapus permanen dari database
        return response()->noContent();
    }
}