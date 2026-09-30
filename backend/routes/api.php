<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RegisterController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Endpoint lama tetap tersedia.
Route::post('/register', [RegisterController::class, 'store']);

// Endpoint autentikasi.
Route::prefix('auth')->group(function () {
    Route::post('/register', [RegisterController::class, 'store']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Endpoint yang memerlukan token Sanctum.
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Endpoint contoh khusus Admin.
    Route::get('/admin/check', function () {
        return response()->json([
            'message' => 'Akses admin berhasil.',
        ]);
    })->middleware('admin');
});
