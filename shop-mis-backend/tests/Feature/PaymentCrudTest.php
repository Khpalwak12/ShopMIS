<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Payment;
use App\Models\Sale;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class PaymentCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_recording_a_payment_updates_the_sale_totals(): void
    {
        $customer = Customer::create(['name' => 'Paying Customer']);
        $sale = $this->createSale($customer, '1');

        $this->postJson('/api/payments', [
            'customer_id' => $customer->id,
            'sale_id' => $sale->id,
            'amount' => 30,
            'payment_date' => '2026-01-15',
            'notes' => 'First payment',
        ])->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Payment recorded successfully.')
            ->assertJsonPath('data.amount', 30);

        $this->assertDatabaseHas('sales', [
            'id' => $sale->id,
            'paid_amount' => 50,
            'due_amount' => 50,
        ]);
    }

    public function test_updating_a_payment_recalculates_the_same_sale(): void
    {
        $customer = Customer::create(['name' => 'Editing Customer']);
        $sale = $this->createSale($customer, '1');
        $payment = $this->recordPayment($customer, $sale, 30);

        $this->putJson("/api/payments/{$payment->id}", [
            'customer_id' => $customer->id,
            'sale_id' => $sale->id,
            'amount' => 10,
            'payment_date' => '2026-01-16',
            'notes' => 'Corrected payment',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Payment updated successfully.')
            ->assertJsonPath('data.amount', 10)
            ->assertJsonPath('data.notes', 'Corrected payment');

        $this->assertDatabaseHas('sales', [
            'id' => $sale->id,
            'paid_amount' => 30,
            'due_amount' => 70,
        ]);

        $this->assertDatabaseHas('payments', [
            'id' => $payment->id,
            'amount' => 10,
            'notes' => 'Corrected payment',
        ]);
    }

    public function test_moving_a_payment_to_another_sale_restores_the_old_sale(): void
    {
        $firstCustomer = Customer::create(['name' => 'First Customer']);
        $secondCustomer = Customer::create(['name' => 'Second Customer']);

        $firstSale = $this->createSale($firstCustomer, '1');
        $secondSale = $this->createSale($secondCustomer, '2', 200, 50);

        $payment = $this->recordPayment(
            $firstCustomer,
            $firstSale,
            30
        );

        $this->putJson("/api/payments/{$payment->id}", [
            'customer_id' => $secondCustomer->id,
            'sale_id' => $secondSale->id,
            'amount' => 40,
            'payment_date' => '2026-01-16',
            'notes' => 'Moved payment',
        ])->assertOk();

        $this->assertDatabaseHas('sales', [
            'id' => $firstSale->id,
            'paid_amount' => 20,
            'due_amount' => 80,
        ]);

        $this->assertDatabaseHas('sales', [
            'id' => $secondSale->id,
            'paid_amount' => 90,
            'due_amount' => 110,
        ]);
    }

    public function test_rejects_an_update_above_the_available_due_amount(): void
    {
        $customer = Customer::create(['name' => 'Overpaying Customer']);
        $sale = $this->createSale($customer, '1');
        $payment = $this->recordPayment($customer, $sale, 30);

        $this->putJson("/api/payments/{$payment->id}", [
            'customer_id' => $customer->id,
            'sale_id' => $sale->id,
            'amount' => 81,
            'payment_date' => '2026-01-16',
        ])->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'Payment cannot be greater than the remaining due amount.'
            );

        $this->assertDatabaseHas('sales', [
            'id' => $sale->id,
            'paid_amount' => 50,
            'due_amount' => 50,
        ]);

        $this->assertDatabaseHas('payments', [
            'id' => $payment->id,
            'amount' => 30,
        ]);
    }

    public function test_deleting_a_payment_restores_the_sale_totals(): void
    {
        $customer = Customer::create(['name' => 'Deleting Customer']);
        $sale = $this->createSale($customer, '1');
        $payment = $this->recordPayment($customer, $sale, 30);

        $this->deleteJson("/api/payments/{$payment->id}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Payment deleted successfully.');

        $this->assertModelMissing($payment);

        $this->assertDatabaseHas('sales', [
            'id' => $sale->id,
            'paid_amount' => 20,
            'due_amount' => 80,
        ]);
    }

    public function test_deletes_a_payment_without_a_sale(): void
    {
        $customer = Customer::create(['name' => 'Walk-in Customer']);

        $payment = Payment::create([
            'customer_id' => $customer->id,
            'sale_id' => null,
            'amount' => 15,
            'payment_date' => '2026-01-15',
        ]);

        $this->deleteJson("/api/payments/{$payment->id}")
            ->assertOk();

        $this->assertModelMissing($payment);
    }

    private function createSale(
        Customer $customer,
        string $invoiceNumber,
        float $totalAmount = 100,
        float $paidAmount = 20
    ): Sale {
        return Sale::create([
            'invoice_number' => $invoiceNumber,
            'customer_id' => $customer->id,
            'sale_date' => '2026-01-10',
            'total_amount' => $totalAmount,
            'paid_amount' => $paidAmount,
            'due_amount' => $totalAmount - $paidAmount,
        ]);
    }

    private function recordPayment(
        Customer $customer,
        Sale $sale,
        float $amount
    ): Payment {
        $response = $this->postJson('/api/payments', [
            'customer_id' => $customer->id,
            'sale_id' => $sale->id,
            'amount' => $amount,
            'payment_date' => '2026-01-15',
        ])->assertCreated();

        return Payment::findOrFail($response->json('data.id'));
    }
}
