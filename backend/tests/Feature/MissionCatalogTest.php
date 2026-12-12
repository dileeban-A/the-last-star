<?php

namespace Tests\Feature;

use App\Models\GameSession;
use App\Models\Mission;
use App\Models\MissionProgress;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissionCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_is_seeded_idempotently_and_returned_in_order(): void
    {
        $this->seed()->seed();

        $response = $this->getJson('/api/v1/missions')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.slug', 'lantern-trail');

        $this->assertSame([1, 2, 3, 4, 5], array_column($response->json('data'), 'position'));
        $this->assertDatabaseCount('users', 0);
    }

    public function test_mission_detail_exposes_the_public_fields_by_slug(): void
    {
        $this->seed();

        $this->getJson('/api/v1/missions/lantern-trail')
            ->assertOk()
            ->assertExactJson(['data' => [
                'slug' => 'lantern-trail',
                'position' => 1,
                'title' => 'Lantern Trail',
                'fragment_code' => 'ember',
            ]]);

        $this->get('/api/v1/missions/unknown')
            ->assertNotFound()
            ->assertHeader('Content-Type', 'application/json');

        $this->postJson('/api/v1/missions', ['slug' => 'new-mission'])->assertMethodNotAllowed();
    }

    public function test_session_progress_is_isolated_and_removed_with_its_session(): void
    {
        $this->seed();

        $mission = Mission::query()->where('slug', 'lantern-trail')->firstOrFail();
        $first = GameSession::query()->create();
        $second = GameSession::query()->create();

        $progress = new MissionProgress;
        $progress->mission()->associate($mission);
        $first->missionProgress()->save($progress);

        $this->assertTrue($progress->gameSession->is($first));
        $this->assertTrue($progress->mission->is($mission));
        $this->assertSame(0, $second->missionProgress()->count());

        $first->delete();

        $this->assertDatabaseCount('mission_progress', 0);
        $this->assertDatabaseCount('missions', 15);
        $this->assertDatabaseCount('game_sessions', 1);
    }

    public function test_session_cannot_have_duplicate_progress_for_a_mission(): void
    {
        $this->seed();

        $session = GameSession::query()->create();
        $mission = Mission::query()->firstOrFail();

        $progress = new MissionProgress;
        $progress->mission()->associate($mission);
        $session->missionProgress()->save($progress);

        $duplicate = $progress->replicate();
        $this->expectException(UniqueConstraintViolationException::class);
        $session->missionProgress()->save($duplicate);
    }
}
