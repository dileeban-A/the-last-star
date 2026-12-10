<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminSessionTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = '/api/v1/admin/session';

    public function test_admin_can_sign_in_and_out_and_session_id_rotates(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $this->withSession(['_token' => 'original-token']);
        $originalSession = session()->getId();

        $this->postJson(self::ENDPOINT, ['email' => strtoupper($admin->email), 'password' => 'password'])
            ->assertOk()
            ->assertExactJson(['data' => ['name' => $admin->name, 'email' => $admin->email]]);

        $authenticatedSession = session()->getId();
        $this->assertNotSame($originalSession, $authenticatedSession);
        $this->assertAuthenticatedAs($admin, 'web');

        $this->getJson(self::ENDPOINT)->assertOk()->assertJsonPath('data.email', $admin->email);
        $this->deleteJson(self::ENDPOINT)->assertNoContent();

        $this->assertNotSame($authenticatedSession, session()->getId());
        $this->assertGuest('web');
        Auth::forgetGuards();
        $this->getJson(self::ENDPOINT)->assertUnauthorized();
    }

    public function test_guests_and_bearer_requests_cannot_access_admin_session(): void
    {
        $this->getJson(self::ENDPOINT)->assertUnauthorized();
        $this->getJson(self::ENDPOINT, ['Authorization' => 'Bearer unused-token'])->assertUnauthorized();
        $this->deleteJson(self::ENDPOINT)->assertUnauthorized();
        $this->postJson('/api/v1/admin/register', [])->assertNotFound();
    }

    public function test_non_admin_accounts_cannot_access_admin_session(): void
    {
        $user = User::factory()->create();

        $this->postJson(self::ENDPOINT, ['email' => $user->email, 'password' => 'password'])
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'The email or password is incorrect.']);

        $this->assertGuest('web');
        $this->actingAs($user, 'web')->getJson(self::ENDPOINT)->assertForbidden();
    }

    public function test_existing_session_loses_access_when_role_is_removed(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->postJson(self::ENDPOINT, ['email' => $admin->email, 'password' => 'password'])
            ->assertOk();

        $admin->is_admin = false;
        $admin->save();
        Auth::forgetGuards();

        $this->getJson(self::ENDPOINT)->assertForbidden();
    }

    public function test_login_validates_and_throttles_repeated_attempts(): void
    {
        $this->postJson(self::ENDPOINT)->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson(self::ENDPOINT, ['email' => 'nobody@example.test', 'password' => 'wrong'])
                ->assertUnauthorized()
                ->assertExactJson(['message' => 'The email or password is incorrect.']);
        }

        $this->postJson(self::ENDPOINT, ['email' => 'NOBODY@example.test', 'password' => 'wrong'])
            ->assertTooManyRequests()
            ->assertHeader('Retry-After');
    }

    public function test_admin_command_creates_a_hashed_password_and_refuses_an_existing_address(): void
    {
        $password = 'phase-three-test-password';

        $this->artisan('admin:create')
            ->expectsQuestion('Name', 'Test Administrator')
            ->expectsQuestion('Email', 'Admin@example.test')
            ->expectsQuestion('Password (at least 15 characters, up to 72 bytes)', $password)
            ->expectsQuestion('Confirm password', $password)
            ->assertSuccessful();

        $admin = User::query()->where('email', 'admin@example.test')->firstOrFail();
        $this->assertTrue($admin->is_admin);
        $this->assertNotSame($password, $admin->password);
        $this->assertTrue(Hash::check($password, $admin->password));

        $this->artisan('admin:create')
            ->expectsQuestion('Name', 'Duplicate')
            ->expectsQuestion('Email', 'admin@example.test')
            ->expectsQuestion('Password (at least 15 characters, up to 72 bytes)', $password)
            ->expectsQuestion('Confirm password', $password)
            ->assertFailed();

        $this->assertDatabaseCount('users', 1);
    }
}
