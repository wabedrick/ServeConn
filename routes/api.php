<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ProviderController;
use App\Http\Controllers\ReviewController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ── Auth Routes ──
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);

    // ── Verification ──
    Route::post('/auth/send-email-otp', [\App\Http\Controllers\VerificationController::class, 'sendEmailOtp']);
    Route::post('/auth/verify-email', [\App\Http\Controllers\VerificationController::class, 'verifyEmail']);
    Route::post('/auth/send-phone-otp', [\App\Http\Controllers\VerificationController::class, 'sendPhoneOtp']);
    Route::post('/auth/verify-phone', [\App\Http\Controllers\VerificationController::class, 'verifyPhone']);

    // ── Notifications ──
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [\App\Http\Controllers\NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/{notification}/read', [\App\Http\Controllers\NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [\App\Http\Controllers\NotificationController::class, 'markAllRead']);
});

// ── Public Provider Routes ──
Route::get('/categories', [ProviderController::class, 'categories']);
Route::get('/providers/search', [ProviderController::class, 'search'])->middleware('throttle:search-providers');
Route::get('/providers', [ProviderController::class, 'index']);
Route::get('/providers/{provider}', [ProviderController::class, 'show']);
Route::get('/providers/{provider}/availability', [ProviderController::class, 'availability']);
Route::get('/providers/{provider}/reviews', [ReviewController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::put('/providers/{provider}/availability', [ProviderController::class, 'updateAvailability']);
    Route::get('/providers/me/dashboard', [ProviderController::class, 'dashboard']);
});

// ── Protected Booking Routes ──
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{booking}', [BookingController::class, 'show']);
    Route::patch('/bookings/{booking}/status', [BookingController::class, 'updateStatus']);
    Route::post('/bookings/{booking}/complete', [BookingController::class, 'complete']);
    Route::post('/bookings/{booking}/review', [ReviewController::class, 'store']);
    Route::post('/bookings/{booking}/verify-payment', [BookingController::class, 'verifyPayment']);

    // ── Chat & Video (authenticated) ──
    Route::get('/bookings/{booking}/messages', [MessageController::class, 'index']);
    Route::post('/bookings/{booking}/messages', [MessageController::class, 'store']);
    Route::get('/bookings/{booking}/meeting-token', [\App\Http\Controllers\MeetingController::class, 'getToken']);
});

// ── Broadcasting Auth (uses Sanctum token from Authorization header) ──
use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:sanctum']]);
