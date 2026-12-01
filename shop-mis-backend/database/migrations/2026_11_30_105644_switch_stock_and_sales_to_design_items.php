<?php

use App\Models\Design;
use App\Models\DesignItem;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('stock_entry_items', function (Blueprint $table): void {
            $table->foreignId('design_item_id')
                ->nullable()
                ->after('design_id')
                ->constrained('design_items');
        });

        Schema::table('sale_items', function (Blueprint $table): void {
            $table->foreignId('design_item_id')
                ->nullable()
                ->after('design_id')
                ->constrained('design_items');
        });

        foreach (Design::query()->get() as $design) {
            $designItem = DesignItem::firstOrCreate(
                [
                    'design_type_id' => $design->id,
                    'name' => $design->name,
                ],
                [
                    'notes' => $design->notes,
                ]
            );

            DB::table('stock_entry_items')
                ->where('design_id', $design->id)
                ->update(['design_item_id' => $designItem->id]);

            DB::table('sale_items')
                ->where('design_id', $design->id)
                ->update(['design_item_id' => $designItem->id]);
        }

        Schema::table('stock_entry_items', function (Blueprint $table): void {
            $table->dropForeign(['design_id']);
            $table->dropColumn('design_id');
        });

        Schema::table('sale_items', function (Blueprint $table): void {
            $table->dropForeign(['design_id']);
            $table->dropColumn('design_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stock_entry_items', function (Blueprint $table): void {
            $table->foreignId('design_id')
                ->nullable()
                ->after('design_item_id')
                ->constrained('designs');
        });

        Schema::table('sale_items', function (Blueprint $table): void {
            $table->foreignId('design_id')
                ->nullable()
                ->after('design_item_id')
                ->constrained('designs');
        });

        DB::table('stock_entry_items')
            ->join(
                'design_items',
                'stock_entry_items.design_item_id',
                '=',
                'design_items.id'
            )
            ->update([
                'stock_entry_items.design_id' => DB::raw(
                    'design_items.design_type_id'
                ),
            ]);

        DB::table('sale_items')
            ->join(
                'design_items',
                'sale_items.design_item_id',
                '=',
                'design_items.id'
            )
            ->update([
                'sale_items.design_id' => DB::raw(
                    'design_items.design_type_id'
                ),
            ]);

        Schema::table('stock_entry_items', function (Blueprint $table): void {
            $table->dropForeign(['design_item_id']);
            $table->dropColumn('design_item_id');
        });

        Schema::table('sale_items', function (Blueprint $table): void {
            $table->dropForeign(['design_item_id']);
            $table->dropColumn('design_item_id');
        });
    }
};
