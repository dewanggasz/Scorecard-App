<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    /**
     * Handle a login request to the application.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function login(Request $request): JsonResponse
    {
        // 1. Validasi input: email dan password wajib diisi
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // 2. Coba autentikasi user
        if (Auth::attempt($credentials)) {
            // 3. Jika berhasil, ambil data user
            $user = Auth::user();

            // Pastikan user adalah instance dari model User
            if ($user instanceof User) {
                // Buat token baru untuk user
                $token = $user->createToken('auth_token')->plainTextToken;

                // 4. Kirim response sukses beserta token dan data user
                return response()->json([
                    'message' => 'Login successful',
                    'access_token' => $token,
                    'token_type' => 'Bearer',
                    // PERBAIKAN: Muat relasi 'role' sebelum mengirim
                    'user' => $user->load('role'),
                ]);
            }
        }

        // 5. Jika gagal, kirim response error
        return response()->json([
            'message' => 'Invalid credentials',
        ], 401); // 401 artinya Unauthorized
    }

    /**
     * Handle a logout request.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully']);
    }
}