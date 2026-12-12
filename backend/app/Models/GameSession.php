<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class GameSession extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return ['star_restored_at' => 'datetime', 'hunt_restored_at' => 'datetime'];
    }

    public function leaderboardEntry(): HasOne
    {
        return $this->hasOne(LeaderboardEntry::class);
    }

    public function missionProgress(): HasMany
    {
        return $this->hasMany(MissionProgress::class);
    }
}
