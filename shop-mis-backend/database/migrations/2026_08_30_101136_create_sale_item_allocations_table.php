<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_item_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('sale_item_id')
                ->constrained('sale_items')
                ->cascadeOnDelete();

            $table->foreignId('stock_entry_item_id')
                ->constrained('stock_entry_items')
                ->restrictOnDelete();

            $table->foreignId('stock_entry_color_id')
                ->constrained('stock_entry_colors')
                ->restrictOnDelete();

            $table->unsignedInteger('quantity');

            $table->decimal('cost_price', 12, 2);

            $table->decimal('cost_amount', 14, 2);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_item_allocations');
    }
};