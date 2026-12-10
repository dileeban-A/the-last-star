<?php

namespace Tests\Feature;

use App\Http\Support\GuestSessionCookie;
use App\Models\GameSession;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestSharingTest extends TestCase
{
    use RefreshDatabase;

    public function test_leaderboard_is_opt_in_and_ranks_server_recorded_finish_times(): void
    {
        $slow = $this->finishedGuest(300);
        $fast = $this->finishedGuest(80);
        $this->finishedGuest(50);

        $this->getJson('/api/v1/leaderboard')->assertOk()->assertJsonCount(0, 'data');

        $this->asGuest($slow)->putJson('/api/v1/guest/leaderboard', ['display_name' => 'Snow Walker'])
            ->assertOk();
        $this->asGuest($fast)->putJson('/api/v1/guest/leaderboard', [
            'display_name' => 'Starlight',
            'elapsed_seconds' => 1,
            'game_session_id' => $slow->id,
        ])->assertOk();
        $this->putJson('/api/v1/guest/leaderboard', ['display_name' => 'Star Elf'])->assertOk();

        $this->getJson('/api/v1/leaderboard')->assertExactJson(['data' => [
            ['rank' => 1, 'display_name' => 'Star Elf', 'elapsed_seconds' => 80],
            ['rank' => 2, 'display_name' => 'Snow Walker', 'elapsed_seconds' => 300],
        ]]);
        $this->getJson('/api/v1/guest/fragments')->assertJsonPath('meta.leaderboard_name', 'Star Elf');
        $this->assertDatabaseCount('leaderboard_entries', 2);
    }

    public function test_sharing_requires_restoration_and_valid_input(): void
    {
        $this->putJson('/api/v1/guest/leaderboard', ['display_name' => 'Anonymous'])->assertUnauthorized();
        $this->postJson('/api/v1/guest/greetings')->assertUnauthorized();

        $this->asGuest(GameSession::query()->create());
        $this->putJson('/api/v1/guest/leaderboard', ['display_name' => 'Early'])->assertConflict();
        $this->postJson('/api/v1/guest/greetings')->assertConflict();

        $this->asGuest($this->finishedGuest(80));
        $this->putJson('/api/v1/guest/leaderboard', ['display_name' => "Unsafe\nname"])
            ->assertUnprocessable()->assertJsonValidationErrors('display_name');
        $this->postJson('/api/v1/guest/greetings', ['message' => str_repeat('x', 241)])
            ->assertUnprocessable()->assertJsonValidationErrors(['sender', 'recipient', 'message']);
    }

    public function test_greeting_link_is_public_and_repeating_the_same_request_reuses_it(): void
    {
        $guest = $this->finishedGuest(80);
        $greeting = ['sender' => 'Asha', 'recipient' => 'Ravi', 'message' => "May your winter be bright.\nMerry Christmas!"];
        $first = $this->asGuest($guest)->postJson('/api/v1/guest/greetings', $greeting)->assertCreated();
        $id = $first->json('data.id');
        $this->assertMatchesRegularExpression('/^[A-Za-z0-9]{24}$/', $id);
        $first->assertExactJson(['data' => $greeting + ['id' => $id]]);
        $this->postJson('/api/v1/guest/greetings', $greeting)->assertOk()->assertExactJson($first->json());
        $this->assertDatabaseCount('christmas_greetings', 1);

        $this->withCookie(GuestSessionCookie::NAME, 'not-a-guest-id')->getJson("/api/v1/greetings/{$id}")
            ->assertOk()->assertExactJson($first->json());
        $this->getJson('/api/v1/greetings/'.str_repeat('x', 24))->assertNotFound();
    }

    private function asGuest(GameSession $guest): self
    {
        return $this->withCredentials()->withCookie(GuestSessionCookie::NAME, $guest->id);
    }

    private function finishedGuest(int $seconds): GameSession
    {
        $guest = new GameSession;
        $guest->created_at = now()->subSeconds($seconds);
        $guest->star_restored_at = now();
        $guest->save();

        return $guest;
    }
}
