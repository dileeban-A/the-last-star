<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\MissionResource;
use App\Models\Mission;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MissionController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MissionResource::collection(Mission::query()->orderBy('position')->get());
    }

    public function show(Mission $mission): MissionResource
    {
        return new MissionResource($mission);
    }
}
