<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\KpiRuleController;
use App\Http\Controllers\Api\MyPerformanceController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\ScorecardCalculationController;
use App\Http\Controllers\Api\ScorecardDataController;
use App\Http\Controllers\Api\ScorecardPeriodController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\FeedbackCommentController;
use App\Http\Controllers\Api\UserPerformanceController;
use App\Http\Controllers\Api\DataImportExportController;
use App\Http\Controllers\Api\ChartController;
use App\Http\Controllers\Api\UserController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Rute Publik (Tidak perlu login)
Route::post('/login', [AuthController::class, 'login']);


// Rute untuk SEMUA PENGGUNA yang sudah login
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/my-performance', [MyPerformanceController::class, 'index']);
    Route::get('/periods', [ScorecardPeriodController::class, 'index']);
    Route::get('/roles', [RoleController::class, 'index']);

    // Rute untuk fitur feedback
    Route::get('/scorecards/{scorecard}/comments', [FeedbackCommentController::class, 'index']);
    Route::post('/scorecards/{scorecard}/comments', [FeedbackCommentController::class, 'store']);
});


// ========================================================================
// Rute yang Dilindungi oleh Hak Akses (Permissions)
// Middleware `role` sekarang mengecek nama hak akses, bukan nama peran.
// ========================================================================


// Hak Akses: view-team-dashboard (diberikan ke Supervisor & Team Leader)
Route::middleware(['auth:sanctum', 'role:view-team-dashboard'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/users/{user}/performance', [UserPerformanceController::class, 'show']);
    Route::get('/charts', [ChartController::class, 'index']);
});


// Hak Akses: manage-users (hanya untuk Supervisor)
Route::middleware(['auth:sanctum', 'role:manage-users'])->group(function () {
    Route::apiResource('users', UserController::class);
    Route::post('users/{user}/restore', [UserController::class, 'restore']);
    Route::delete('users/{user}/force-delete', [UserController::class, 'forceDelete']);

   
    Route::get('/permissions', [PermissionController::class, 'index']);
    Route::get('/roles-with-permissions', [PermissionController::class, 'rolesWithPermissions']);
    Route::post('/permissions/sync', [PermissionController::class, 'syncPermissions']);

    // Rute untuk ekspor
    Route::get('/export/users', [DataImportExportController::class, 'exportUsers']);
});


// Hak Akses: manage-kpi (hanya untuk Supervisor)
Route::middleware(['auth:sanctum', 'role:manage-kpi'])->group(function () {
    Route::get('kpi-rules', [KpiRuleController::class, 'index']);
    Route::put('kpi-rules/{kpiRule}', [KpiRuleController::class, 'update']);
    Route::post('kpi-rules', [KpiRuleController::class, 'store']);
    Route::delete('kpi-rules/{role}/{kpi_name}', [KpiRuleController::class, 'destroyGroup']);
});


// Hak Akses: input-scorecard-data (hanya untuk Supervisor)
Route::middleware(['auth:sanctum', 'role:input-scorecard-data'])->group(function () {
    Route::post('/periods', [ScorecardPeriodController::class, 'store']);
    Route::post('scorecard-data', [ScorecardDataController::class, 'store']);
    Route::post('scorecards/calculate', [ScorecardCalculationController::class, 'calculate']);

    // Rute untuk impor
    Route::post('/import/scorecard', [DataImportExportController::class, 'importScorecard']);
});
