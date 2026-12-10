<?php

namespace Tests\Feature;

use App\Models\GameSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestSessionTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = '/api/v1/guest/session';

    private const COOKIE = 'last-star-guest';

    public function test_guest_entry_creates_and_resumes_a_session_without_a_user_account(): void
    {
        $this->getJson(self::ENDPOINT)->assertNotFound();

        $entry = $this->postJson(self::ENDPOINT)
            ->assertCreated()
            ->assertJsonStructure(['data' => ['started_at']])
            ->assertCookie(self::COOKIE);

        $session = GameSession::query()->sole();
        $cookie = $entry->getCookie(self::COOKIE);
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('lax', $cookie->getSameSite());
        $this->assertSame($session->id, $cookie->getValue());

        $this->withCookie(self::COOKIE, $session->id)->withCredentials()
            ->getJson(self::ENDPOINT)->assertOk()->assertExactJson($entry->json());
        $this->postJson(self::ENDPOINT)->assertOk()->assertExactJson($entry->json());

        $this->assertDatabaseCount('game_sessions', 1);
        $this->assertDatabaseCount('users', 0);
        $this->get('/api/v1/admin/session')->assertUnauthorized()->assertHeader('Content-Type', 'application/json');
    }

    public function test_retry_before_guest_cookie_arrives_reuses_pending_entry(): void
    {
        $entry = $this->postJson(self::ENDPOINT)->assertCreated();

        $this->postJson(self::ENDPOINT)->assertOk()->assertExactJson($entry->json())->assertCookie(self::COOKIE);
        $this->assertDatabaseCount('game_sessions', 1);
    }

    public function test_a_raw_session_id_cannot_be_used_as_a_guest_cookie(): void
    {
        $session = GameSession::query()->create();

        $this->withCredentials()->withUnencryptedCookie(self::COOKIE, $session->id)
            ->getJson(self::ENDPOINT)->assertNotFound();
    }

    public function test_a_deleted_session_cannot_be_resumed(): void
    {
        $session = GameSession::query()->create();
        $session->delete();

        $this->withCredentials()->withCookie(self::COOKIE, $session->id)
            ->getJson(self::ENDPOINT)->assertNotFound();
    }

    public function test_guest_cookie_remains_valid_after_admin_logout(): void
    {
        $session = GameSession::query()->create();
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin, 'web')->withCredentials()->withCookie(self::COOKIE, $session->id)
            ->deleteJson('/api/v1/admin/session')->assertNoContent();

        $this->getJson(self::ENDPOINT)->assertOk();
    }
}
