<?php

namespace Tests\Feature;

use App\Models\Color;
use App\Models\Design;
use App\Models\DesignItem;
use App\Models\Factory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class StockEntryCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_creates_a_stock_entry_with_designs_type_and_designs(): void
    {
        $payload = $this->payload();

        $response = $this->postJson('/api/stock-entries', $payload);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Stock entry created successfully.')
            ->assertJsonPath('data.items.0.design_item.name', 'Stock Design')
            ->assertJsonPath(
                'data.items.0.design_item.design_type.name',
                'Stock Type'
            )
            ->assertJsonPath('data.items.0.colors.0.color.name', 'Red');

        $this->assertDatabaseHas('stock_entry_items', [
            'design_item_id' => $payload['items'][0]['design_item_id'],
            'total_quantity' => 10,
            'remaining_quantity' => 10,
        ]);
    }

    public function test_updates_a_stock_entry(): void
    {
        $payload = $this->payload();

        $stockEntryId = $this->postJson('/api/stock-entries', $payload)
            ->assertCreated()
            ->json('data.id');

        $payload['bill_number'] = 'BILL-UPDATED';
        $payload['items'][0]['total_quantity'] = 12;
        $payload['items'][0]['colors'][0]['quantity'] = 12;

        $this->putJson(
            "/api/stock-entries/{$stockEntryId}",
            $payload
        )->assertOk()
            ->assertJsonPath('message', 'Stock entry updated successfully.')
            ->assertJsonPath('data.bill_number', 'BILL-UPDATED');

        $this->assertDatabaseHas('stock_entry_items', [
            'stock_entry_id' => $stockEntryId,
            'total_quantity' => 12,
            'remaining_quantity' => 12,
        ]);
    }

    public function test_rejects_a_design_that_does_not_belong_to_the_selected_type(): void
    {
        $payload = $this->payload();
        $payload['items'][0]['design_id'] = Design::create([
            'name' => 'Another Type',
        ])->id;

        $this->postJson('/api/stock-entries', $payload)
            ->assertStatus(422);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(): array
    {
        $factory = Factory::create(['name' => 'Stock Factory']);
        $color = Color::create(['name' => 'Red']);
        $designType = Design::create(['name' => 'Stock Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Stock Design',
        ]);

        return [
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-STOCK-1',
            'entry_date' => '2026-01-15',
            'items' => [
                [
                    'design_id' => $designType->id,
                    'design_item_id' => $designItem->id,
                    'cost_price' => 100,
                    'total_quantity' => 10,
                    'colors' => [
                        [
                            'color_id' => $color->id,
                            'quantity' => 10,
                        ],
                    ],
                ],
            ],
        ];
    }
}
