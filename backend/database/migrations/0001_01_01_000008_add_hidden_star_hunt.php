<?php

use App\Game\StarHunt;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('game_sessions', function (Blueprint $table): void {
            $table->timestamp('hunt_restored_at')->nullable();
        });

        $position = 5;
        foreach (StarHunt::PIECES as $slug => $title) {
            DB::table('missions')->insert([
                'position' => ++$position,
                'slug' => $slug,
                'title' => $title,
                'fragment_code' => $slug,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        $pieces = DB::table('missions')->whereIn('slug', array_keys(StarHunt::PIECES));
        DB::table('mission_progress')->whereIn('mission_id', (clone $pieces)->select('id'))->delete();
        $pieces->delete();
        Schema::table('game_sessions', function (Blueprint $table): void {
            $table->dropColumn('hunt_restored_at');
        });
    }
};
