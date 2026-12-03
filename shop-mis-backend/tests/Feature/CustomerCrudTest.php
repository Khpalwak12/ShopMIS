<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Sale;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class CustomerCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_updates_a_customer(): void
    {
        $customer = Customer::create([
            'name' => 'Old Name',
            'phone' => '0700000000',
        ]);

        $response = $this->putJson("/api/customers/{$customer->id}", [
            'name' => 'New Name',
            'phone' => '0788888888',
            'address' => 'Kabul',
            'notes' => 'Updated customer',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Customer updated successfully.')
            ->assertJsonPath('data.name', 'New Name')
            ->assertJsonPath('data.phone', '0788888888')
            ->assertJsonPath('data.address', 'Kabul');

        $this->assertDatabaseHas('customers', [
            'id' => $customer->id,
            'name' => 'New Name',
            'phone' => '0788888888',
            'address' => 'Kabul',
        ]);
    }

    public function test_deletes_a_customer_without_sales(): void
    {
        $customer = Customer::create(['name' => 'Deletable Customer']);

        $response = $this->deleteJson("/api/customers/{$customer->id}");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Customer deleted successfully.');

        $this->assertModelMissing($customer);
    }

    public function test_rejects_deletion_of_a_customer_with_sales(): void
    {
        $customer = Customer::create(['name' => 'Customer With Sale']);

        Sale::create([
            'invoice_number' => '1',
            'customer_id' => $customer->id,
            'sale_date' => '2026-01-15',
            'total_amount' => 100,
            'paid_amount' => 50,
            'due_amount' => 50,
        ]);

        $response = $this->deleteJson("/api/customers/{$customer->id}");

        $response->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonPath(
                'message',
                'Customer cannot be deleted because sales exist for this customer.'
            );

        $this->assertModelExists($customer);
    }
}
