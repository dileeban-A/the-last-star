<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leaderboard_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignUuid('game_session_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('display_name', 32);
            $table->unsignedBigInteger('elapsed_seconds');
            $table->timestamp('finished_at');
            $table->timestamps();
            $table->index(['elapsed_seconds', 'finished_at', 'id']);
        });

        Schema::create('christmas_greetings', function (Blueprint $table): void {
            $table->string('id', 24)->primary();
            $table->foreignUuid('game_session_id')->constrained()->cascadeOnDelete();
            $table->string('content_hash', 64);
            $table->string('sender', 40);
            $table->string('recipient', 40);
            $table->string('message', 240);
            $table->timestamps();
            $table->unique(['game_session_id', 'content_hash']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('christmas_greetings');
        Schema::dropIfExists('leaderboard_entries');
    }
};
