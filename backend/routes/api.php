<?php

use App\Http\Controllers\Api\V1\AdminAnalyticsController;
use App\Http\Controllers\Api\V1\AdminSessionController;
use App\Http\Controllers\Api\V1\GreetingController;
use App\Http\Controllers\Api\V1\GuestProgressController;
use App\Http\Controllers\Api\V1\GuestSessionController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\LeaderboardController;
use App\Http\Controllers\Api\V1\MissionController;
use Illuminate\Support\Facades\Route;

Route::get('v1/health', HealthController::class)->name('api.v1.health');
Route::get('v1/leaderboard', [LeaderboardController::class, 'index'])->name('api.v1.leaderboard.index');
Route::get('v1/greetings/{greeting}', [GreetingController::class, 'show'])
    ->where('greeting', '[A-Za-z0-9]{24}')->name('api.v1.greetings.show');

Route::apiResource('v1/missions', MissionController::class)->only(['index', 'show'])->names([
    'index' => 'api.v1.missions.index',
    'show' => 'api.v1.missions.show',
]);

Route::prefix('v1/admin')->name('api.v1.admin.')->middleware('web')->group(function (): void {
    Route::post('session', [AdminSessionController::class, 'store'])
        ->middleware('throttle:admin-login')->name('session.store');

    Route::middleware(['auth:sanctum', 'can:access-admin'])->group(function (): void {
        Route::get('session', [AdminSessionController::class, 'show'])->name('session.show');
        Route::get('analytics', AdminAnalyticsController::class)->name('analytics');
        Route::delete('session', [AdminSessionController::class, 'destroy'])->name('session.destroy');
    });
});

Route::prefix('v1/guest')->name('api.v1.guest.')->middleware('web')->group(function (): void {
    Route::get('session', [GuestSessionController::class, 'show'])->name('session.show');
    Route::post('session', [GuestSessionController::class, 'store'])
        ->middleware('throttle:guest-entry')->block()->name('session.store');

    Route::post('session/restart', [GuestSessionController::class, 'restart'])
        ->middleware('throttle:guest-entry')->block()->name('session.restart');

    Route::get('fragments', [GuestProgressController::class, 'index'])->name('fragments.index');
    Route::put('fragments/{mission}', [GuestProgressController::class, 'collect'])
        ->middleware('throttle:guest-fragments')->name('fragments.store');
    Route::put('missions/{mission}/completion', [GuestProgressController::class, 'complete'])
        ->middleware('throttle:guest-fragments')->name('missions.complete');
    Route::put('railway/lap', [GuestProgressController::class, 'recordRailwayLap'])
        ->middleware('throttle:guest-fragments')->name('railway.lap');
    Route::put('star/restoration', [GuestProgressController::class, 'restore'])
        ->middleware('throttle:guest-fragments')->name('star.restore');
    Route::put('leaderboard', [LeaderboardController::class, 'store'])
        ->middleware('throttle:guest-sharing')->name('leaderboard.store');
    Route::post('greetings', [GreetingController::class, 'store'])
        ->middleware('throttle:guest-sharing')->name('greetings.store');
});
