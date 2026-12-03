<?php

namespace Tests\Feature;

use App\Models\Color;
use App\Models\Design;
use App\Models\DesignItem;
use App\Models\Factory;
use App\Models\StockEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class SaleCrudTest extends TestCase
{
    use AuthenticatesApi;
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

        $stockColor = $stockItem->colors()->create([
            'color_id' => $color->id,
            'quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $this->postJson('/api/sales', [
            'sale_date' => '2026-01-20',
            'paid_amount' => 50,
            'items' => [
                [
                    'design_id' => $designType->id,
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
            ->assertJsonPath('data.invoice_number', '1')
            ->assertJsonPath('data.total_amount', 50)
            ->assertJsonPath(
                'data.items.0.design_item.design_type.name',
                'Sale Type'
            );

        $this->assertDatabaseHas('sale_items', [
            'design_item_id' => $designItem->id,
            'quantity' => 5,
        ]);

        $this->assertDatabaseHas('stock_entry_items', [
            'id' => $stockItem->id,
            'remaining_quantity' => 5,
        ]);

        $this->assertDatabaseHas('stock_entry_colors', [
            'id' => $stockColor->id,
            'remaining_quantity' => 5,
        ]);

        $this->getJson("/api/reports/stock/design/{$designItem->id}")
            ->assertOk()
            ->assertJsonPath('data.colors.0.remaining_quantity', 5);
    }

    public function test_generates_sequential_bill_numbers(): void
    {
        $factory = Factory::create(['name' => 'Bill Factory']);
        $color = Color::create(['name' => 'Orange']);
        $designType = Design::create(['name' => 'Bill Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Bill Design',
        ]);

        $stockEntry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-NUMBER-1',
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

        $payload = [
            'sale_date' => '2026-01-20',
            'paid_amount' => 0,
            'items' => [
                [
                    'design_id' => $designType->id,
                    'design_item_id' => $designItem->id,
                    'selling_price' => 10,
                    'colors' => [
                        [
                            'color_id' => $color->id,
                            'quantity' => 1,
                        ],
                    ],
                ],
            ],
        ];

        $this->postJson('/api/sales', $payload)
            ->assertCreated()
            ->assertJsonPath('data.invoice_number', '1');

        $this->postJson('/api/sales', $payload)
            ->assertCreated()
            ->assertJsonPath('data.invoice_number', '2');
    }

    public function test_rejects_a_design_that_does_not_belong_to_the_selected_type(): void
    {
        $color = Color::create(['name' => 'Green']);
        $designType = Design::create(['name' => 'Sale Type']);
        $otherType = Design::create(['name' => 'Other Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Sale Design',
        ]);

        $this->postJson('/api/sales', [
            'sale_date' => '2026-01-20',
            'paid_amount' => 0,
            'items' => [
                [
                    'design_id' => $otherType->id,
                    'design_item_id' => $designItem->id,
                    'selling_price' => 10,
                    'colors' => [
                        [
                            'color_id' => $color->id,
                            'quantity' => 1,
                        ],
                    ],
                ],
            ],
        ])->assertStatus(422);
    }

    public function test_updates_a_sale_and_reallocates_stock(): void
    {
        $factory = Factory::create(['name' => 'Update Factory']);
        $color = Color::create(['name' => 'Yellow']);
        $designType = Design::create(['name' => 'Update Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Update Design',
        ]);

        $stockEntry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-UPDATE-1',
            'entry_date' => '2026-01-15',
        ]);

        $stockItem = $stockEntry->items()->create([
            'design_item_id' => $designItem->id,
            'cost_price' => 50,
            'total_quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $stockColor = $stockItem->colors()->create([
            'color_id' => $color->id,
            'quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $saleId = $this->postJson('/api/sales', [
            'sale_date' => '2026-01-20',
            'paid_amount' => 50,
            'items' => [
                [
                    'design_id' => $designType->id,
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
        ])->assertCreated()->json('data.id');

        $this->putJson("/api/sales/{$saleId}", [
            'sale_date' => '2026-01-21',
            'paid_amount' => 80,
            'items' => [
                [
                    'design_id' => $designType->id,
                    'design_item_id' => $designItem->id,
                    'selling_price' => 10,
                    'colors' => [
                        [
                            'color_id' => $color->id,
                            'quantity' => 8,
                        ],
                    ],
                ],
            ],
        ])->assertOk()
            ->assertJsonPath('message', 'Sale updated successfully.')
            ->assertJsonPath('data.total_amount', 80);

        $this->assertDatabaseHas('sale_items', [
            'sale_id' => $saleId,
            'quantity' => 8,
        ]);

        $this->assertDatabaseHas('stock_entry_colors', [
            'id' => $stockColor->id,
            'remaining_quantity' => 2,
        ]);

        $this->assertDatabaseHas('stock_entry_items', [
            'id' => $stockItem->id,
            'remaining_quantity' => 2,
        ]);
    }

    public function test_deletes_a_sale_and_restores_stock(): void
    {
        $factory = Factory::create(['name' => 'Delete Factory']);
        $color = Color::create(['name' => 'Purple']);
        $designType = Design::create(['name' => 'Delete Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Delete Design',
        ]);

        $stockEntry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-DELETE-1',
            'entry_date' => '2026-01-15',
        ]);

        $stockItem = $stockEntry->items()->create([
            'design_item_id' => $designItem->id,
            'cost_price' => 50,
            'total_quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $stockColor = $stockItem->colors()->create([
            'color_id' => $color->id,
            'quantity' => 10,
            'remaining_quantity' => 10,
        ]);

        $saleId = $this->postJson('/api/sales', [
            'sale_date' => '2026-01-20',
            'paid_amount' => 50,
            'items' => [
                [
                    'design_id' => $designType->id,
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
        ])->assertCreated()->json('data.id');

        $this->deleteJson("/api/sales/{$saleId}")
            ->assertOk()
            ->assertJsonPath('message', 'Sale deleted successfully.');

        $this->assertDatabaseMissing('sales', ['id' => $saleId]);

        $this->assertDatabaseHas('stock_entry_colors', [
            'id' => $stockColor->id,
            'remaining_quantity' => 10,
        ]);

        $this->assertDatabaseHas('stock_entry_items', [
            'id' => $stockItem->id,
            'remaining_quantity' => 10,
        ]);
    }
}
