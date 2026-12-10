<?php

namespace App\Http\Support;

use App\Models\GameSession;
use Illuminate\Http\Request;

class GuestSessionCookie
{
    public const NAME = 'last-star-guest';

    public static function resolve(Request $request): ?GameSession
    {
        $id = $request->cookie(self::NAME);

        return is_string($id) ? GameSession::query()->find($id) : null;
    }
}
