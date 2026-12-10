<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Support\GuestSessionCookie;
use App\Models\ChristmasGreeting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class GreetingController extends Controller
{
    public function show(string $greeting): JsonResponse
    {
        $card = ChristmasGreeting::query()->find($greeting);

        if ($card === null) {
            return response()->json(['message' => 'This greeting could not be found.'], 404);
        }

        return response()->json(['data' => $card->card()]);
    }

    public function store(Request $request): JsonResponse
    {
        $guest = GuestSessionCookie::resolve($request);

        if ($guest === null) {
            return response()->json(['message' => 'No guest session was found.'], 401);
        }

        if ($guest->star_restored_at === null) {
            return response()->json(['message' => 'Restore the star to create a Christmas greeting.'], 409);
        }

        $greeting = $request->validate([
            'sender' => ['required', 'string', 'max:40', 'not_regex:/[\p{Cc}\p{Cf}]/u'],
            'recipient' => ['required', 'string', 'max:40', 'not_regex:/[\p{Cc}\p{Cf}]/u'],
            'message' => ['required', 'string', 'max:240'],
        ]);
        $hash = hash('sha256', json_encode($greeting, JSON_THROW_ON_ERROR));

        $card = ChristmasGreeting::query()->firstOrCreate(
            ['game_session_id' => $guest->id, 'content_hash' => $hash],
            $greeting + ['id' => Str::random(24)],
        );

        return response()->json(['data' => $card->card()], $card->wasRecentlyCreated ? 201 : 200)
            ->header('Cache-Control', 'no-store');
    }
}
