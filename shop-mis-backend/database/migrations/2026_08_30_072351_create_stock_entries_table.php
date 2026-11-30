<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_entries', function (Blueprint $table) {
            $table->id();

            $table->foreignId('factory_id')
                ->constrained('factories')
                ->restrictOnDelete();

            $table->string('bill_number');
            $table->date('entry_date');
            $table->text('notes')->nullable();

            $table->timestamps();

            $table->unique(['factory_id', 'bill_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_entries');
    }
};