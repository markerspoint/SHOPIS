<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DispensingController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\DispensedLogsController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\AuditLogController;

// Authentication Routes
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Protected Pharmacy Routes
Route::middleware('auth')->group(function () {
    // Dashboard overview
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    
    // Patient Dispensing Module
    Route::get('/dispense', [DispensingController::class, 'index'])->name('dispense.index');
    Route::post('/dispense', [DispensingController::class, 'store'])->name('dispense.store');
    
    // Patient Records Module
    Route::get('/patients', [PatientController::class, 'index'])->name('patients.index');
    
    // Dispensed Logs Module
    Route::get('/dispensed-logs', [DispensedLogsController::class, 'index'])->name('dispensed-logs.index');
    Route::post('/dispensed-logs/medicine', [DispensedLogsController::class, 'storeMedicine'])->name('dispensed-logs.store-medicine');
    Route::put('/dispensed-logs/medicine/{medicine}', [DispensedLogsController::class, 'updateMedicine'])->name('dispensed-logs.update-medicine');
    Route::delete('/dispensed-logs/medicine/{medicine}', [DispensedLogsController::class, 'destroyMedicine'])->name('dispensed-logs.destroy-medicine');
    
    // Reports Module
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/reports/export', [ReportController::class, 'export'])->name('reports.export');
    
    // Audit Logs Module
    Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
});
