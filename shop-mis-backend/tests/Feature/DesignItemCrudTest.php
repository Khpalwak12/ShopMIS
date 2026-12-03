<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\DesignItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class DesignItemCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_creates_a_design_with_type_name_and_notes(): void
    {
        $designType = Design::create(['name' => 'Summer Collection']);

        $response = $this->postJson('/api/design-items', [
            'design_type_id' => $designType->id,
            'name' => 'Summer Dress',
            'notes' => 'Light fabric',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Designs created successfully.')
            ->assertJsonPath('data.design_type_id', $designType->id)
            ->assertJsonPath('data.design_type.name', 'Summer Collection')
            ->assertJsonPath('data.name', 'Summer Dress')
            ->assertJsonPath('data.notes', 'Light fabric');

        $this->assertDatabaseHas('design_items', [
            'design_type_id' => $designType->id,
            'name' => 'Summer Dress',
            'notes' => 'Light fabric',
        ]);
    }

    public function test_requires_a_valid_designs_type(): void
    {
        $this->postJson('/api/design-items', [
            'design_type_id' => 999,
            'name' => 'Summer Dress',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('design_type_id');
    }

    public function test_updates_and_deletes_a_design(): void
    {
        $designType = Design::create(['name' => 'Summer Collection']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Summer Dress',
        ]);

        $this->putJson("/api/design-items/{$designItem->id}", [
            'design_type_id' => $designType->id,
            'name' => 'Winter Dress',
            'notes' => 'Warm fabric',
        ])->assertOk()
            ->assertJsonPath('message', 'Designs updated successfully.')
            ->assertJsonPath('data.name', 'Winter Dress')
            ->assertJsonPath('data.notes', 'Warm fabric');

        $this->deleteJson("/api/design-items/{$designItem->id}")
            ->assertOk()
            ->assertJsonPath('message', 'Designs deleted successfully.');

        $this->assertDatabaseMissing('design_items', [
            'id' => $designItem->id,
        ]);
    }
}
