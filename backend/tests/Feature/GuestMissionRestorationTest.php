<?php

namespace Tests\Feature;

use App\Game\StarHunt;
use App\Http\Support\GuestSessionCookie;
use App\Models\GameSession;
use App\Models\Mission;
use App\Models\MissionProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestMissionRestorationTest extends TestCase
{
    use RefreshDatabase;

    private const BASE = '/api/v1/guest';

    public function test_mission_requires_a_valid_attempt_and_unlocks_only_its_fragment(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();
        $this->putJson(self::BASE.'/missions/lantern-trail/completion', ['moves' => [2, 0, 3, 1]])->assertUnauthorized();
        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id);

        $this->putJson(self::BASE.'/fragments/lantern-trail')->assertConflict();
        $this->putJson(self::BASE.'/missions/lantern-trail/completion', ['moves' => [0, 1, 2, 3]])->assertUnprocessable();
        $this->putJson(self::BASE.'/missions/lantern-trail/completion', ['moves' => ['a' => 2, 'b' => 0, 'c' => 3, 'd' => 1]])
            ->assertUnprocessable();
        $this->assertDatabaseCount('mission_progress', 0);

        $solution = ['moves' => [2, 0, 3, 1]];
        $first = $this->putJson(self::BASE.'/missions/lantern-trail/completion', $solution)
            ->assertOk()->assertJsonPath('data.collected_at', null);
        $this->assertNotNull($first->json('data.completed_at'));

        $this->travel(2)->minutes();
        $this->putJson(self::BASE.'/missions/lantern-trail/completion', $solution)->assertExactJson($first->json());
        $this->putJson(self::BASE.'/fragments/frozen-chimes')->assertConflict();
        $this->putJson(self::BASE.'/fragments/lantern-trail')->assertOk();
        $this->assertDatabaseCount('mission_progress', 1);
    }

    public function test_legacy_fragment_is_preserved_when_its_mission_is_completed(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();
        $mission = Mission::query()->where('slug', 'frozen-chimes')->firstOrFail();

        $legacy = new MissionProgress;
        $legacy->mission()->associate($mission);
        $legacy->fragment_collected_at = now()->subDay();
        $guest->missionProgress()->save($legacy);
        $timestamp = $legacy->fragment_collected_at->toISOString();

        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id)
            ->putJson(self::BASE.'/missions/frozen-chimes/completion', ['moves' => [1, 3, 0, 2, 1]])
            ->assertOk()->assertJsonPath('data.collected_at', $timestamp);

        $this->assertDatabaseCount('mission_progress', 1);
    }

    public function test_restoration_requires_all_ten_hidden_pieces_and_is_idempotent(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();
        $other = GameSession::query()->create();
        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id);
        $this->putJson(self::BASE.'/star/restoration')->assertConflict();

        $guest->star_restored_at = now()->subDay();
        $guest->save();
        $this->getJson(self::BASE.'/fragments')->assertJsonPath('meta.restored_at', null);

        foreach (array_keys(StarHunt::PIECES) as $slug) {
            $this->putJson(self::BASE.'/star/restoration')->assertConflict();
            if ($slug === StarHunt::RAILWAY_PIECE) {
                $this->putJson(self::BASE."/fragments/{$slug}")->assertConflict();
                $this->putJson(self::BASE.'/railway/lap')->assertOk()->assertJsonPath('data.railway_lap_complete', true);
            }
            $this->putJson(self::BASE."/fragments/{$slug}")->assertOk();
        }

        $first = $this->putJson(self::BASE.'/star/restoration')->assertOk();
        $this->assertNotNull($first->json('data.restored_at'));
        $this->travel(2)->minutes();
        $this->putJson(self::BASE.'/star/restoration')->assertOk()->assertExactJson($first->json());
        $this->getJson(self::BASE.'/fragments')->assertOk()
            ->assertJsonPath('meta.restored_at', $first->json('data.restored_at'));

        $this->withCookie(GuestSessionCookie::NAME, $other->id)
            ->putJson(self::BASE.'/star/restoration')->assertConflict();
    }
}
