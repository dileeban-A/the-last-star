<?php

namespace App\Game;

class MissionChallenges
{
    private const SOLUTIONS = [
        'lantern-trail' => [2, 0, 3, 1],
        'frozen-chimes' => [1, 3, 0, 2, 1],
        'workshop-rescue' => [1, 2, 0],
        'sleigh-run' => [2, 0, 1, 0, 2],
        'bell-tower' => [1, 3, 2],
    ];

    public static function slugs(): array
    {
        return array_keys(self::SOLUTIONS);
    }

    public static function accepts(string $slug, array $moves): bool
    {
        return isset(self::SOLUTIONS[$slug]) && self::SOLUTIONS[$slug] === $moves;
    }
}
