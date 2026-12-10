<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('game_sessions', function (Blueprint $table): void {
            $table->index('created_at');
            $table->index('star_restored_at');
        });

        Schema::table('mission_progress', function (Blueprint $table): void {
            $table->index(['completed_at', 'mission_id']);
            $table->index(['fragment_collected_at', 'mission_id']);
        });

        Schema::table('leaderboard_entries', fn (Blueprint $table) => $table->index('created_at'));
        Schema::table('christmas_greetings', fn (Blueprint $table) => $table->index('created_at'));
    }

    public function down(): void
    {
        Schema::table('christmas_greetings', fn (Blueprint $table) => $table->dropIndex(['created_at']));
        Schema::table('leaderboard_entries', fn (Blueprint $table) => $table->dropIndex(['created_at']));
        Schema::table('mission_progress', function (Blueprint $table): void {
            $table->dropIndex(['fragment_collected_at', 'mission_id']);
            $table->dropIndex(['completed_at', 'mission_id']);
        });
        Schema::table('game_sessions', function (Blueprint $table): void {
            $table->dropIndex(['star_restored_at']);
            $table->dropIndex(['created_at']);
        });
    }
};
