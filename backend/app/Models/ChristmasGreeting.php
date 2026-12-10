<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['id', 'game_session_id', 'content_hash', 'sender', 'recipient', 'message'])]
class ChristmasGreeting extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    public function card(): array
    {
        return $this->only(['id', 'sender', 'recipient', 'message']);
    }
}
