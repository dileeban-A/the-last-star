<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Mission;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Mission */
class MissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'position' => $this->position,
            'title' => $this->title,
            'fragment_code' => $this->fragment_code,
        ];
    }
}
