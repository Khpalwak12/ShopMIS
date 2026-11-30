<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::dropIfExists('design_colors');

        Schema::table('designs', function (Blueprint $table): void {
            $table->dropForeign(['factory_id']);
            $table->dropUnique(['code']);
        });

        Schema::table('designs', function (Blueprint $table): void {
            $table->dropColumn(['factory_id', 'code']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('designs', function (Blueprint $table): void {
            $table->foreignId('factory_id')
                ->nullable()
                ->constrained('factories')
                ->cascadeOnDelete();

            $table->string('code')
                ->nullable()
                ->unique();
        });

        Schema::create('design_colors', function (Blueprint $table): void {
            $table->id();

            $table->foreignId('design_id')
                ->constrained('designs')
                ->cascadeOnDelete();

            $table->foreignId('color_id')
                ->constrained('colors')
                ->cascadeOnDelete();

            $table->timestamps();

            $table->unique(['design_id', 'color_id']);
        });
    }
};
