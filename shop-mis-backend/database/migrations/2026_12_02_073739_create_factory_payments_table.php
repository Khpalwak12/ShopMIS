<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('factory_payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('factory_id')
                ->constrained('factories')
                ->restrictOnDelete();

            $table->decimal('amount', 14, 2);
            $table->date('payment_date');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(['factory_id', 'payment_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('factory_payments');
    }
};
