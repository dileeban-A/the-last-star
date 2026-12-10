<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Support\GuestSessionCookie;
use App\Models\LeaderboardEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    public function index(): JsonResponse
    {
        $entries = LeaderboardEntry::query()->orderBy('elapsed_seconds')->orderBy('finished_at')->orderBy('id')
            ->limit(50)->get(['display_name', 'elapsed_seconds'])->map(
                fn (LeaderboardEntry $entry, int $index): array => [
                    'rank' => $index + 1,
                    'display_name' => $entry->display_name,
                    'elapsed_seconds' => $entry->elapsed_seconds,
                ],
            );

        return response()->json(['data' => $entries]);
    }

    public function store(Request $request): JsonResponse
    {
        $guest = GuestSessionCookie::resolve($request);

        if ($guest === null) {
            return response()->json(['message' => 'No guest session was found.'], 401);
        }

        if ($guest->star_restored_at === null) {
            return response()->json(['message' => 'Restore the star to publish a result.'], 409);
        }

        $validated = $request->validate(['display_name' => ['required', 'string', 'max:32', 'not_regex:/[\p{Cc}\p{Cf}]/u']]);
        $name = $validated['display_name'];

        LeaderboardEntry::query()->upsert([[
            'game_session_id' => $guest->id,
            'display_name' => $name,
            'elapsed_seconds' => max(0, (int) $guest->created_at->diffInSeconds($guest->star_restored_at)),
            'finished_at' => $guest->star_restored_at,
        ]], ['game_session_id'], ['display_name']);

        return response()->json(['data' => ['display_name' => $name]])->header('Cache-Control', 'no-store');
    }
}
