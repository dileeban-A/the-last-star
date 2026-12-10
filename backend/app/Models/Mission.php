<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mission extends Model
{
    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
