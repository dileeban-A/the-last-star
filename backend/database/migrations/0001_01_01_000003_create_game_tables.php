<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missions', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->unsignedTinyInteger('position')->unique();
            $table->string('title');
            $table->string('fragment_code')->unique();
            $table->timestamps();
        });

        Schema::create('game_sessions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->timestamps();
        });

        Schema::create('mission_progress', function (Blueprint $table): void {
            $table->id();
            $table->foreignUuid('game_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mission_id')->constrained()->restrictOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('fragment_collected_at')->nullable();
            $table->timestamps();

            $table->unique(['game_session_id', 'mission_id']);
            $table->index('mission_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mission_progress');
        Schema::dropIfExists('game_sessions');
        Schema::dropIfExists('missions');
    }
};
