<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Support\GuestSessionCookie;
use App\Models\GameSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GuestSessionController extends Controller
{
    private const PENDING_SESSION = 'guest_entry_session_id';

    private const COOKIE_MINUTES = 60 * 24 * 30;

    public function store(Request $request): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session !== null) {
            $request->session()->forget(self::PENDING_SESSION);

            return $this->sessionResponse($session);
        }

        // Reuse the first entry if its response is retried before the guest cookie arrives.
        $pendingId = $request->session()->get(self::PENDING_SESSION);
        $session = is_string($pendingId) ? GameSession::query()->find($pendingId) : null;
        $status = 200;

        if ($session === null) {
            $session = GameSession::query()->create();
            $request->session()->put(self::PENDING_SESSION, $session->id);
            $status = 201;
        }

        return $this->entryResponse($session, $status);
    }

    public function restart(Request $request): JsonResponse
    {
        $previous = GuestSessionCookie::resolve($request);

        if ($previous === null) {
            return response()->json(['message' => 'No guest session was found.'], 401);
        }

        if ($previous->hunt_restored_at === null) {
            return response()->json(['message' => 'Finish the current hunt before starting again.'], 409);
        }

        $pending = $request->session()->get('guest_replay');
        $session = ($pending['previous'] ?? null) === $previous->id
            ? GameSession::query()->find($pending['next'])
            : null;

        if ($session !== null) {
            return $this->entryResponse($session, 200);
        }

        $session = GameSession::query()->create();
        $request->session()->put('guest_replay', ['previous' => $previous->id, 'next' => $session->id]);

        return $this->entryResponse($session, 201);
    }

    private function entryResponse(GameSession $session, int $status): JsonResponse
    {
        return $this->sessionResponse($session, $status)->withCookie(cookie(
            name: GuestSessionCookie::NAME,
            value: $session->id,
            minutes: self::COOKIE_MINUTES,
            path: '/',
            secure: config('session.secure'),
            httpOnly: true,
            sameSite: 'lax',
        ));
    }

    public function show(Request $request): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        return $session === null
            ? response()->json(['message' => 'No guest session was found.'], 404)->header('Cache-Control', 'no-store')
            : $this->sessionResponse($session);
    }

    private function sessionResponse(GameSession $session, int $status = 200): JsonResponse
    {
        return response()->json(['data' => ['started_at' => $session->created_at->toISOString()]], $status)
            ->header('Cache-Control', 'no-store');
    }
}
