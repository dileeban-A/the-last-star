<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use PDOException;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $connected = true;

        try {
            DB::connection('sqlite')->selectOne('select 1');
        } catch (PDOException) {
            Log::warning('The API health check could not query SQLite.');
            $connected = false;
        }

        return response()->json([
            'success' => $connected,
            'message' => $connected ? 'The Last Star API is operational' : 'The Last Star database is unavailable',
            'data' => [
                'application' => config('app.name'),
                'status' => $connected ? 'healthy' : 'unhealthy',
                'database' => $connected ? 'connected' : 'unavailable',
                'api_version' => 'v1',
            ],
        ], $connected ? 200 : 503, ['Cache-Control' => 'no-store']);
    }
}
