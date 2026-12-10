<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\GameAnalytics;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAnalyticsController extends Controller
{
    public function __invoke(Request $request, GameAnalytics $analytics): JsonResponse
    {
        $validated = $request->validate(['days' => ['sometimes', 'integer', 'in:7,30,90']]);

        return response()->json(['data' => $analytics->forDays((int) ($validated['days'] ?? 7))])
            ->header('Cache-Control', 'private, no-store');
    }
}
