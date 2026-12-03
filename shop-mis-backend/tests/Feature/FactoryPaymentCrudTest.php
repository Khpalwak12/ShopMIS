<?php

namespace Tests\Feature;

use App\Models\Factory;
use App\Models\FactoryPayment;
use App\Models\StockEntry;
use App\Models\StockEntryItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class FactoryPaymentCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_factory_totals_show_purchased_paid_and_due(): void
    {
        $factory = Factory::create(['name' => 'Credit Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');
        $this->createStockEntry($factory, 'BILL-2', 50, 20, '2026-02-10');

        FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 250,
            'payment_date' => '2026-03-01',
        ]);

        $response = $this->getJson('/api/factories')->assertOk();

        $this->assertEquals(2000, $response->json('data.0.total_purchased'));
        $this->assertEquals(250, $response->json('data.0.total_paid'));
        $this->assertEquals(1750, $response->json('data.0.total_due'));
    }

    public function test_records_a_factory_payment(): void
    {
        $factory = Factory::create(['name' => 'Paying Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');

        $this->postJson('/api/factory-payments', [
            'factory_id' => $factory->id,
            'amount' => 400,
            'payment_date' => '2026-01-20',
            'notes' => 'First instalment',
        ])->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Factory payment recorded successfully.')
            ->assertJsonPath('data.factory.name', 'Paying Factory')
            ->assertJsonPath('data.notes', 'First instalment');

        $this->assertDatabaseHas('factory_payments', [
            'factory_id' => $factory->id,
            'amount' => 400,
            'notes' => 'First instalment',
        ]);
    }

    public function test_rejects_a_payment_above_the_factory_due(): void
    {
        $factory = Factory::create(['name' => 'Overpaid Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');

        $this->postJson('/api/factory-payments', [
            'factory_id' => $factory->id,
            'amount' => 1001,
            'payment_date' => '2026-01-20',
        ])->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'Payment cannot be greater than the factory remaining due amount.'
            );

        $this->assertDatabaseCount('factory_payments', 0);
    }

    public function test_updates_a_factory_payment(): void
    {
        $factory = Factory::create(['name' => 'Editing Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');

        $payment = FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 400,
            'payment_date' => '2026-01-20',
        ]);

        $this->putJson("/api/factory-payments/{$payment->id}", [
            'factory_id' => $factory->id,
            'amount' => 700,
            'payment_date' => '2026-01-22',
            'notes' => 'Corrected amount',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Factory payment updated successfully.')
            ->assertJsonPath('data.notes', 'Corrected amount');

        $this->assertDatabaseHas('factory_payments', [
            'id' => $payment->id,
            'amount' => 700,
            'notes' => 'Corrected amount',
        ]);
    }

    public function test_deleting_a_factory_payment_restores_the_due(): void
    {
        $factory = Factory::create(['name' => 'Deleting Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');

        $payment = FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 400,
            'payment_date' => '2026-01-20',
        ]);

        $this->deleteJson("/api/factory-payments/{$payment->id}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Factory payment deleted successfully.');

        $this->assertModelMissing($payment);

        $response = $this->getJson("/api/factories/{$factory->id}")
            ->assertOk();

        $this->assertEquals(0, $response->json('data.total_paid'));
        $this->assertEquals(1000, $response->json('data.total_due'));
    }

    public function test_factory_ledger_allocates_payments_to_the_oldest_bills_first(): void
    {
        $factory = Factory::create(['name' => 'Ledger Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');
        $this->createStockEntry($factory, 'BILL-2', 100, 10, '2026-02-10');

        FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 1500,
            'payment_date' => '2026-03-01',
        ]);

        $response = $this->getJson("/api/factories/{$factory->id}/ledger")
            ->assertOk()
            ->assertJsonPath('success', true);

        $entries = $response->json('data.stock_entries');

        $this->assertCount(2, $entries);

        $this->assertEquals('BILL-1', $entries[0]['bill_number']);
        $this->assertEquals(1000, $entries[0]['paid_amount']);
        $this->assertEquals(0, $entries[0]['due_amount']);

        $this->assertEquals('BILL-2', $entries[1]['bill_number']);
        $this->assertEquals(500, $entries[1]['paid_amount']);
        $this->assertEquals(500, $entries[1]['due_amount']);

        $this->assertEquals(1500, $response->json('data.factory.total_paid'));
        $this->assertEquals(500, $response->json('data.factory.total_due'));
        $this->assertCount(1, $response->json('data.payments'));
    }

    public function test_rejects_deleting_a_factory_with_payments(): void
    {
        $factory = Factory::create(['name' => 'Factory With Payments']);

        FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 100,
            'payment_date' => '2026-01-20',
        ]);

        $this->deleteJson("/api/factories/{$factory->id}")
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonPath(
                'message',
                'Factory cannot be deleted because it has payments.'
            );

        $this->assertModelExists($factory);
    }

    public function test_dashboard_shows_factory_totals(): void
    {
        $factory = Factory::create(['name' => 'Dashboard Factory']);

        $this->createStockEntry($factory, 'BILL-1', 100, 10, '2026-01-10');

        FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 250,
            'payment_date' => '2026-01-20',
        ]);

        $response = $this->getJson('/api/dashboard')->assertOk();

        $summary = $response->json('data.summary');

        $this->assertEquals(1000, $summary['total_factory_purchased']);
        $this->assertEquals(250, $summary['total_factory_paid']);
        $this->assertEquals(750, $summary['total_factory_due']);
    }

    private function createStockEntry(
        Factory $factory,
        string $billNumber,
        float $costPrice,
        int $quantity,
        string $entryDate
    ): StockEntry {
        $entry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => $billNumber,
            'entry_date' => $entryDate,
        ]);

        StockEntryItem::create([
            'stock_entry_id' => $entry->id,
            'cost_price' => $costPrice,
            'total_quantity' => $quantity,
            'remaining_quantity' => $quantity,
        ]);

        return $entry;
    }
}
