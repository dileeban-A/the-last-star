<?php

namespace Tests\Feature;

use App\Http\Support\GuestSessionCookie;
use App\Models\GameSession;
use App\Models\Mission;
use App\Models\MissionProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestFragmentTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = '/api/v1/guest/fragments';

    public function test_catalog_returns_five_ordered_fragments_for_guest(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();

        $response = $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id)
            ->getJson(self::ENDPOINT)->assertOk()->assertJsonCount(5, 'data');

        $this->assertSame([1, 2, 3, 4, 5], array_column($response->json('data'), 'position'));
        $this->assertSame(array_fill(0, 5, null), array_column($response->json('data'), 'collected_at'));
    }

    public function test_pickup_is_idempotent_and_cannot_target_another_guest(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();
        $other = GameSession::query()->create();
        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id);

        $this->putJson('/api/v1/guest/missions/lantern-trail/completion', ['moves' => [2, 0, 3, 1]])->assertOk();

        $first = $this->putJson(self::ENDPOINT.'/lantern-trail', ['game_session_id' => $other->id])
            ->assertOk()->assertJsonPath('data.fragment_code', 'ember');
        $collectedAt = $first->json('data.collected_at');

        $this->assertNotNull($collectedAt);
        $this->travel(2)->minutes();
        $this->putJson(self::ENDPOINT.'/lantern-trail')->assertOk()->assertExactJson($first->json());
        $this->getJson(self::ENDPOINT)->assertOk()->assertJsonPath('data.0.collected_at', $collectedAt);

        $this->assertDatabaseCount('mission_progress', 1);
        $this->assertDatabaseHas('mission_progress', ['game_session_id' => $guest->id]);
        $this->withCookie(GuestSessionCookie::NAME, $other->id)
            ->getJson(self::ENDPOINT)->assertOk()->assertJsonPath('data.0.collected_at', null);
    }

    public function test_pickup_preserves_existing_mission_completion(): void
    {
        $this->seed();
        $guest = GameSession::query()->create();
        $mission = Mission::query()->where('slug', 'frozen-chimes')->firstOrFail();
        $progress = new MissionProgress;
        $progress->mission()->associate($mission);
        $progress->completed_at = now()->subDay();
        $guest->missionProgress()->save($progress);

        $completedAt = $progress->completed_at->toISOString();

        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id)
            ->putJson(self::ENDPOINT.'/frozen-chimes')->assertOk();

        $progress->refresh();
        $this->assertSame($completedAt, $progress->completed_at->toISOString());
        $this->assertNotNull($progress->fragment_collected_at);
        $this->assertDatabaseCount('mission_progress', 1);
    }

    public function test_pickup_requires_a_valid_guest_and_known_fragment(): void
    {
        $this->seed();

        $this->getJson(self::ENDPOINT)->assertUnauthorized();
        $this->putJson(self::ENDPOINT.'/lantern-trail')->assertUnauthorized();

        $guest = GameSession::query()->create();
        $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id)
            ->putJson(self::ENDPOINT.'/unknown')->assertNotFound();
        $this->assertDatabaseCount('mission_progress', 0);
    }
}
