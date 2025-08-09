<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\JsonResponse;

class RoleController extends Controller
{
    /**
     * Menampilkan daftar semua peran.
     */
    public function index(): JsonResponse
    {
        return response()->json(Role::all());
    }
}

