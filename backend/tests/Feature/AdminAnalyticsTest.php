<?php

namespace Tests\Feature;

use App\Models\GameSession;
use App\Models\Mission;
use App\Models\MissionProgress;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AdminAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = '/api/v1/admin/analytics';

    public function test_access_requires_an_administrator(): void
    {
        $this->get(self::ENDPOINT)->assertUnauthorized()->assertHeader('Content-Type', 'application/json');
        $this->actingAs(User::factory()->create(), 'web')->getJson(self::ENDPOINT)->assertForbidden();
    }

    public function test_reporting_period_is_validated(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]), 'web');
        $this->getJson(self::ENDPOINT.'?days=8')->assertUnprocessable()->assertJsonValidationErrors('days');
        $this->getJson(self::ENDPOINT.'?days[]=7')->assertUnprocessable()->assertJsonValidationErrors('days');
        $this->getJson(self::ENDPOINT.'?days=90')->assertOk()->assertJsonCount(90, 'data.daily');
    }

    public function test_dashboard_separates_period_activity_from_the_guest_cohort(): void
    {
        $this->seed();
        $this->travelTo(CarbonImmutable::parse('2026-12-10 12:00', 'Asia/Kolkata'));
        $now = CarbonImmutable::now('Asia/Kolkata');
        $yesterday = $now->subDay();
        $finished = $this->guest($now->subDays(6)->startOfDay(), $yesterday);
        $earlier = $this->guest($now->subDays(8), $now->subDays(2));
        $midway = $this->guest($now);
        $this->guest($now->addDay()->startOfDay());

        foreach (Mission::query()->where('position', '<=', 5)->get() as $mission) {
            $this->progress($finished, $mission, $yesterday, $yesterday);
        }

        $lanternTrail = Mission::query()->where('slug', 'lantern-trail')->firstOrFail();
        $this->progress($earlier, $lanternTrail, $now->subDays(7), $now->subDays(5));
        $this->progress($midway, $lanternTrail, $now);

        DB::table('leaderboard_entries')->insert([
            'game_session_id' => $finished->id, 'display_name' => 'Example player',
            'elapsed_seconds' => 900, 'finished_at' => $yesterday,
            'created_at' => $now, 'updated_at' => $now,
        ]);
        DB::table('christmas_greetings')->insert([
            'id' => str_repeat('a', 24), 'game_session_id' => $finished->id,
            'content_hash' => str_repeat('b', 64), 'sender' => 'Sender', 'recipient' => 'Recipient',
            'message' => 'Private content for this test.', 'created_at' => $now, 'updated_at' => $now,
        ]);

        $this->actingAs(User::factory()->create(['is_admin' => true]), 'web');
        $response = $this->getJson(self::ENDPOINT)->assertOk()
            ->assertJsonPath('data.period', [
                'days' => 7, 'start_date' => '2026-12-04', 'end_date' => '2026-12-10', 'timezone' => 'Asia/Kolkata',
            ])
            ->assertJsonPath('data.totals', [
                'guest_sessions' => 2, 'restorations' => 2, 'mission_completions' => 6, 'fragments_collected' => 6,
                'leaderboard_publications' => 1, 'greetings_created' => 1,
            ])
            ->assertJsonPath('data.cohort', [
                'guest_sessions' => 2, 'completed_a_mission' => 2, 'collected_all_fragments' => 1, 'restored_star' => 1,
            ])
            ->assertJsonCount(7, 'data.daily')
            ->assertJsonPath('data.daily.0', ['date' => '2026-12-04', 'guest_sessions' => 1, 'restorations' => 0])
            ->assertJsonPath('data.daily.1', ['date' => '2026-12-05', 'guest_sessions' => 0, 'restorations' => 0])
            ->assertJsonPath('data.daily.4.restorations', 1)
            ->assertJsonPath('data.missions.0', [
                'slug' => 'lantern-trail', 'title' => 'Lantern Trail', 'completions' => 2, 'fragments_collected' => 2,
            ])
            ->assertDontSee('Example player')
            ->assertDontSee('Private content for this test.')
            ->assertDontSee($finished->id);

        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $this->getJson(self::ENDPOINT.'?days=30')->assertOk()->assertJsonCount(30, 'data.daily')
            ->assertJsonPath('data.totals.guest_sessions', 3)
            ->assertJsonPath('data.totals.mission_completions', 7);
    }

    private function guest(CarbonImmutable $created, ?CarbonImmutable $restored = null): GameSession
    {
        $session = new GameSession;
        $session->created_at = $created;
        $session->star_restored_at = $restored;
        $session->save();

        return $session;
    }

    private function progress(GameSession $session, Mission $mission, CarbonImmutable $completed, ?CarbonImmutable $fragment = null): void
    {
        $progress = new MissionProgress;
        $progress->mission()->associate($mission);
        $progress->completed_at = $completed;
        $progress->fragment_collected_at = $fragment;
        $session->missionProgress()->save($progress);
    }
}
