<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_entry_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('stock_entry_id')
                ->constrained('stock_entries')
                ->cascadeOnDelete();

            $table->foreignId('design_id')
                ->constrained('designs')
                ->restrictOnDelete();

            $table->decimal('cost_price', 12, 2);
            $table->unsignedInteger('total_quantity');
            $table->unsignedInteger('remaining_quantity');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_entry_items');
    }
};