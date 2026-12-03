<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class DesignCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_creates_a_design_with_only_name_and_notes(): void
    {
        $response = $this->postJson('/api/designs', [
            'name' => 'Summer Dress',
            'notes' => 'Light fabric',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Designs Type created successfully.')
            ->assertJsonPath('data.name', 'Summer Dress')
            ->assertJsonPath('data.notes', 'Light fabric')
            ->assertJsonMissingPath('data.factory_id')
            ->assertJsonMissingPath('data.code')
            ->assertJsonMissingPath('data.colors');

        $this->assertDatabaseHas('designs', [
            'name' => 'Summer Dress',
            'notes' => 'Light fabric',
        ]);
    }

    public function test_updates_a_design_without_removed_fields(): void
    {
        $design = $this->postJson('/api/designs', [
            'name' => 'Summer Dress',
        ])->json('data');

        $response = $this->putJson("/api/designs/{$design['id']}", [
            'name' => 'Winter Dress',
            'notes' => 'Warm fabric',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Designs Type updated successfully.')
            ->assertJsonPath('data.name', 'Winter Dress')
            ->assertJsonMissingPath('data.factory_id')
            ->assertJsonMissingPath('data.code')
            ->assertJsonMissingPath('data.colors');

        $this->assertDatabaseHas('designs', [
            'id' => $design['id'],
            'name' => 'Winter Dress',
            'notes' => 'Warm fabric',
        ]);
    }
}
