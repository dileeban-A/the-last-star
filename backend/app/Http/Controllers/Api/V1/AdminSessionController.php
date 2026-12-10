<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminLoginRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AdminSessionController extends Controller
{
    public function store(AdminLoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();
        $password = $credentials['password'];

        if (strlen($password) > 72 || str_contains($password, "\0") ||
            ! Auth::guard('web')->attempt($credentials + ['is_admin' => true])) {
            return response()->json(['message' => 'The email or password is incorrect.'], 401)
                ->header('Cache-Control', 'no-store');
        }

        $request->session()->regenerate();

        return $this->show($request);
    }

    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()->only(['name', 'email'])])
            ->header('Cache-Control', 'no-store');
    }

    public function destroy(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent()->header('Cache-Control', 'no-store');
    }
}
