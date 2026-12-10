<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeaderboardEntry extends Model
{
    protected function casts(): array
    {
        return ['elapsed_seconds' => 'integer', 'finished_at' => 'datetime'];
    }
}
