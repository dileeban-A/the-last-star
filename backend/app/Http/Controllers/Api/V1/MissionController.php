<?php

namespace App\Http\Controllers\Api\V1;

use App\Game\MissionChallenges;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\MissionResource;
use App\Models\Mission;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MissionController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MissionResource::collection(Mission::query()->whereIn('slug', MissionChallenges::slugs())->orderBy('position')->get());
    }

    public function show(Mission $mission): MissionResource
    {
        abort_unless(in_array($mission->slug, MissionChallenges::slugs(), true), 404);

        return new MissionResource($mission);
    }
}
