<?php

namespace Tests\Feature;

use App\Models\Factory;
use App\Models\StockEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class FactoryDeletionTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_deletes_factory_and_returns_success_message(): void
    {
        $factory = Factory::create(['name' => 'Deletable Factory']);

        $response = $this->deleteJson("/api/factories/{$factory->id}");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Factory deleted successfully.');

        $this->assertModelMissing($factory);
    }

    public function test_rejects_deletion_of_factory_with_stock_entries(): void
    {
        $factory = Factory::create(['name' => 'Factory With Stock']);

        StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-1',
            'entry_date' => '2026-01-15',
        ]);

        $response = $this->deleteJson("/api/factories/{$factory->id}");

        $response->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Factory cannot be deleted because it has stock entries.');

        $this->assertModelExists($factory);
    }
}
