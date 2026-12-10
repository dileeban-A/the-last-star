<?php

namespace App\Providers;

use App\Http\Support\GuestSessionCookie;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Sanctum::getAccessTokenFromRequestUsing(static fn (): null => null);

        Gate::define('access-admin', static fn (User $user): bool => $user->is_admin === true);

        RateLimiter::for('guest-entry', static fn (Request $request): Limit => Limit::perMinute(20)->by($request->ip()));

        RateLimiter::for('guest-fragments', static fn (Request $request): Limit => Limit::perMinute(60)
            ->by($request->cookie(GuestSessionCookie::NAME) ?? $request->ip()));

        RateLimiter::for('guest-sharing', static fn (Request $request): Limit => Limit::perMinute(12)
            ->by($request->cookie(GuestSessionCookie::NAME) ?? $request->ip()));

        RateLimiter::for('admin-login', static function (Request $request): array {
            $email = $request->input('email');
            $identity = is_string($email) ? mb_strtolower(trim($email)) : '';

            return [
                Limit::perMinute(30)->by('ip:'.$request->ip()),
                Limit::perMinute(5)->by('identity:'.hash('sha256', $identity.'|'.$request->ip())),
            ];
        });
    }
}
