<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\KpiRuleController;
use App\Http\Controllers\Api\ScorecardDataController;
use App\Http\Controllers\Api\ScorecardCalculationController;

// Rute untuk login
Route::post('/login', [AuthController::class, 'login']);

// Rute yang memerlukan autentikasi
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

Route::middleware(['auth:sanctum', 'role:supervisor'])->group(function () {
    Route::apiResource('users', UserController::class);

    // Rute untuk Manajemen Aturan KPI
    Route::get('kpi-rules', [KpiRuleController::class, 'index']);
    Route::put('kpi-rules/{kpiRule}', [KpiRuleController::class, 'update']);

    // Rute untuk input data scorecard manual
    Route::post('scorecard-data', [ScorecardDataController::class, 'store']);

    // Rute untuk memicu kalkulasi scorecard
    Route::post('scorecards/calculate', [ScorecardCalculationController::class, 'calculate']);
});