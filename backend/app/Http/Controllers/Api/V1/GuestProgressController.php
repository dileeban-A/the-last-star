<?php

namespace App\Http\Controllers\Api\V1;

use App\Game\MissionChallenges;
use App\Game\StarHunt;
use App\Http\Controllers\Controller;
use App\Http\Support\GuestSessionCookie;
use App\Models\GameSession;
use App\Models\Mission;
use App\Models\MissionProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GuestProgressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session === null) {
            return $this->missingSession();
        }

        $progress = $session->missionProgress()->get()->keyBy('mission_id');

        $fragments = Mission::query()->whereIn('slug', array_keys(StarHunt::PIECES))->orderBy('position')->get()->map(
            fn (Mission $mission): array => $this->fragmentData($mission, $progress->get($mission->id)),
        );

        return $this->json([
            'data' => $fragments,
            'meta' => [
                'hunt_seed' => substr(hash('sha256', $session->id), 0, 8),
                'restored_at' => $session->hunt_restored_at?->toISOString(),
                'railway_lap_complete' => $session->railway_lap_at !== null,
                'leaderboard_name' => $session->leaderboardEntry()->value('display_name'),
            ],
        ]);
    }

    public function collect(Request $request, Mission $mission): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session === null) {
            return $this->missingSession();
        }

        if (isset(StarHunt::PIECES[$mission->slug])) {
            if ($mission->slug === StarHunt::RAILWAY_PIECE && ! $session->missionProgress()
                ->where('mission_id', $mission->id)->whereNotNull('fragment_collected_at')->exists()) {
                $otherPieces = array_diff(array_keys(StarHunt::PIECES), [StarHunt::RAILWAY_PIECE]);
                $found = $session->missionProgress()->whereNotNull('fragment_collected_at')
                    ->whereHas('mission', fn ($query) => $query->whereIn('slug', $otherPieces))->count();

                if ($session->railway_lap_at === null || $found !== count($otherPieces)) {
                    return $this->json(['message' => 'Find nine pieces and complete a full train round first.'], 409);
                }
            }

            $now = now();
            $session->missionProgress()->insertOrIgnore([
                'game_session_id' => $session->id,
                'mission_id' => $mission->id,
                'fragment_collected_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $entry = $session->missionProgress()->where('mission_id', $mission->id)->firstOrFail();

            return $this->json(['data' => $this->fragmentData($mission, $entry)]);
        }

        $progress = $session->missionProgress()->where('mission_id', $mission->id);
        (clone $progress)->whereNotNull('completed_at')->whereNull('fragment_collected_at')
            ->update(['fragment_collected_at' => now()]);
        $entry = $progress->first();

        if ($entry?->fragment_collected_at === null) {
            return $this->json(['message' => 'Complete the mission to unlock this fragment.'], 409);
        }

        return $this->json(['data' => $this->fragmentData($mission, $entry)]);
    }

    public function complete(Request $request, Mission $mission): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session === null) {
            return $this->missingSession();
        }

        $validated = $request->validate([
            'moves' => ['required', 'array', 'list', 'min:3', 'max:5'],
            'moves.*' => ['required', 'integer', 'between:0,3'],
        ]);

        if (! MissionChallenges::accepts($mission->slug, array_map(intval(...), $validated['moves']))) {
            return $this->json(['message' => 'That attempt did not solve the mission. Try again.'], 422);
        }

        $entry = DB::transaction(function () use ($session, $mission): MissionProgress {
            $now = now();
            $session->missionProgress()->insertOrIgnore([
                'game_session_id' => $session->id,
                'mission_id' => $mission->id,
                'completed_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $progress = $session->missionProgress()->where('mission_id', $mission->id);
            (clone $progress)->whereNull('completed_at')->update(['completed_at' => $now]);

            return $progress->firstOrFail();
        });

        return $this->json(['data' => $this->fragmentData($mission, $entry)]);
    }

    public function recordRailwayLap(Request $request): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session === null) {
            return $this->missingSession();
        }

        GameSession::query()->whereKey($session->id)->whereNull('railway_lap_at')
            ->update(['railway_lap_at' => now()]);

        return $this->json(['data' => ['railway_lap_complete' => true]]);
    }

    public function restore(Request $request): JsonResponse
    {
        $session = GuestSessionCookie::resolve($request);

        if ($session === null) {
            return $this->missingSession();
        }

        if ($session->hunt_restored_at === null) {
            $required = array_keys(StarHunt::PIECES);
            $ready = $session->missionProgress()->whereNotNull('fragment_collected_at')
                ->whereHas('mission', fn ($query) => $query->whereIn('slug', $required))->count();

            if ($ready !== count($required)) {
                return $this->json(['message' => 'Find all ten hidden star pieces first.'], 409);
            }

            GameSession::query()->whereKey($session->id)->whereNull('hunt_restored_at')
                ->update([
                    'hunt_restored_at' => now(),
                    'star_restored_at' => DB::raw('COALESCE(star_restored_at, CURRENT_TIMESTAMP)'),
                ]);
            $session->refresh();
        }

        return $this->json(['data' => ['restored_at' => $session->hunt_restored_at->toISOString()]]);
    }

    private function missingSession(): JsonResponse
    {
        return $this->json(['message' => 'No guest session was found.'], 401);
    }

    private function json(array $data, int $status = 200): JsonResponse
    {
        return response()->json($data, $status)->header('Cache-Control', 'no-store');
    }

    private function fragmentData(Mission $mission, ?MissionProgress $progress): array
    {
        return [
            'slug' => $mission->slug,
            'title' => $mission->title,
            'position' => $mission->position,
            'fragment_code' => $mission->fragment_code,
            'collected_at' => $progress?->fragment_collected_at?->toISOString(),
            'completed_at' => $progress?->completed_at?->toISOString(),
        ];
    }
}
