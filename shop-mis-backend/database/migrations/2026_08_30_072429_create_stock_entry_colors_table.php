<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_entry_colors', function (Blueprint $table) {
            $table->id();

            $table->foreignId('stock_entry_item_id')
                ->constrained('stock_entry_items')
                ->cascadeOnDelete();

            $table->foreignId('color_id')
                ->constrained('colors')
                ->restrictOnDelete();

            $table->unsignedInteger('quantity');
            $table->unsignedInteger('remaining_quantity');

            $table->timestamps();

            $table->unique([
                'stock_entry_item_id',
                'color_id'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_entry_colors');
    }
};