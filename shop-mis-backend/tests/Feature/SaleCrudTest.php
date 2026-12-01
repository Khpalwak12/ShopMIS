<?php

namespace Tests\Feature;

use App\Models\Color;
use App\Models\Design;
use App\Models\DesignItem;
use App\Models\Factory;
use App\Models\StockEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaleCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_sale_uses_designs_and_reduces_stock(): void
    {
        $factory = Factory::create(['name' => 'Sale Factory']);
        $color = Color::create(['name' => 'Blue']);
        $designType = Design::create(['name' => 'Sale Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Sale Design',
        ]);

        $stockEntry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-SALE-1',
            'entry_date' => '2026-01-15',
        ]);

        $stockItem = $stockEntry->items()->create([
            'design_item_id' => $designItem->id,
            'cost_price' => 50,
            'total_quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $stockItem->colors()->create([
            'color_id' => $color->id,
            'quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $this->postJson('/api/sales', [
            'sale_date' => '2026-01-20',
            'paid_amount' => 50,
            'items' => [
                [
                    'design_item_id' => $designItem->id,
                    'selling_price' => 10,
                    'colors' => [
                        [
                            'color_id' => $color->id,
                            'quantity' => 5,
                        ],
                    ],
                ],
            ],
        ])->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_amount', 50);

        $this->assertDatabaseHas('sale_items', [
            'design_item_id' => $designItem->id,
            'quantity' => 5,
        ]);

        $this->assertDatabaseHas('stock_entry_items', [
            'id' => $stockItem->id,
            'remaining_quantity' => 5,
        ]);
    }
}
