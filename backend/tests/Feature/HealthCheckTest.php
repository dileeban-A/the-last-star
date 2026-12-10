<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_health_checks_the_isolated_sqlite_database(): void
    {
        $this->assertSame(':memory:', config('database.connections.sqlite.database'));

        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertExactJson([
                'success' => true,
                'message' => 'The Last Star API is operational',
                'data' => [
                    'application' => 'The Last Star',
                    'status' => 'healthy',
                    'database' => 'connected',
                    'api_version' => 'v1',
                ],
            ]);
    }

    public function test_health_returns_safe_json_when_sqlite_cannot_connect(): void
    {
        config(['app.debug' => true, 'database.connections.sqlite.database' => '/missing-last-star-test/database.sqlite']);
        DB::purge('sqlite');

        $this->getJson('/api/v1/health')
            ->assertServiceUnavailable()
            ->assertExactJson([
                'success' => false,
                'message' => 'The Last Star database is unavailable',
                'data' => [
                    'application' => 'The Last Star',
                    'status' => 'unhealthy',
                    'database' => 'unavailable',
                    'api_version' => 'v1',
                ],
            ]);
    }
}
