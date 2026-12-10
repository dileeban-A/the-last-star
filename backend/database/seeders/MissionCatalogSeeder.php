<?php

namespace Database\Seeders;

use App\Models\Mission;
use Illuminate\Database\Seeder;

class MissionCatalogSeeder extends Seeder
{
    public function run(): void
    {
        Mission::query()->upsert([
            ['position' => 1, 'slug' => 'lantern-trail', 'title' => 'Lantern Trail', 'fragment_code' => 'ember'],
            ['position' => 2, 'slug' => 'frozen-chimes', 'title' => 'Frozen Chimes', 'fragment_code' => 'frost'],
            ['position' => 3, 'slug' => 'workshop-rescue', 'title' => 'Workshop Rescue', 'fragment_code' => 'spark'],
            ['position' => 4, 'slug' => 'sleigh-run', 'title' => 'Sleigh Run', 'fragment_code' => 'northwind'],
            ['position' => 5, 'slug' => 'bell-tower', 'title' => 'Bell Tower', 'fragment_code' => 'starlight'],
        ], ['slug'], ['title']);
    }
}
