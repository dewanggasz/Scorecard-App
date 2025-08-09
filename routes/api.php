<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\KpiRuleController;
use App\Http\Controllers\Api\ScorecardDataController;
use App\Http\Controllers\Api\ScorecardCalculationController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\ScorecardPeriodController;
use App\Http\Controllers\Api\MyPerformanceController;
use App\Http\Controllers\Api\DashboardController;

// Rute publik
Route::post('/login', [AuthController::class, 'login']);

// ========================================================================
// PERUBAHAN KUNCI DI SINI
// ========================================================================

// Grup rute yang bisa diakses oleh SEMUA PENGGUNA yang sudah login
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/roles', [RoleController::class, 'index']);
    Route::get('/my-performance', [MyPerformanceController::class, 'index']);
    
    // Memindahkan rute periods ke sini agar bisa diakses semua peran
    Route::get('/periods', [ScorecardPeriodController::class, 'index']);
});

// Grup rute yang HANYA bisa diakses oleh SUPERVISOR yang sudah login
Route::middleware(['auth:sanctum', 'role:supervisor'])->group(function () {
    Route::apiResource('users', UserController::class);
    Route::post('users/{user}/restore', [UserController::class, 'restore']);
    Route::delete('users/{user}/force-delete', [UserController::class, 'forceDelete']);
    
    Route::get('kpi-rules', [KpiRuleController::class, 'index']);
    Route::put('kpi-rules/{kpiRule}', [KpiRuleController::class, 'update']);
    Route::post('kpi-rules', [KpiRuleController::class, 'store']);
    Route::delete('kpi-rules/{role}/{kpi_name}', [KpiRuleController::class, 'destroyGroup']);
    
    Route::post('scorecard-data', [ScorecardDataController::class, 'store']);
    Route::post('scorecards/calculate', [ScorecardCalculationController::class, 'calculate']);

    // Hanya 'store' (membuat) periode yang butuh akses supervisor
    Route::post('/periods', [ScorecardPeriodController::class, 'store']);

    // untuk mengambil data dashboard manajerial
    Route::get('/dashboard', [DashboardController::class, 'index']);
});