<?php

namespace App\Game;

class StarHunt
{
    public const RAILWAY_PIECE = 'northeast-pine';

    public const PIECES = [
        'cottage-step' => 'Cottage Step',
        'workshop-back' => 'Workshop Back',
        'clock-tower-back' => 'Clock Tower Back',
        'north-cottage' => 'North Cottage',
        'eastern-cottage' => 'Eastern Cottage',
        'west-pine' => 'West Pine',
        'southwest-pine' => 'Southwest Pine',
        'southeast-pine' => 'Southeast Pine',
        'east-pine' => 'East Pine',
        self::RAILWAY_PIECE => 'Northeast Pine',
    ];
}
