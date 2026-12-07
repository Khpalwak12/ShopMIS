<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Design;
use App\Models\DesignItem;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Factory;
use App\Models\FactoryPayment;
use App\Models\Sale;
use App\Models\StockEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_factories_report_returns_purchases_payments_and_due(): void
    {
        $factory = Factory::create([
            'name' => 'Report Factory',
            'phone' => '0700000000',
        ]);

        $entry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'REPORT-1',
            'entry_date' => '2026-01-05',
        ]);

        $entry->items()->create([
            'design_item_id' => $this->createDesignItem(),
            'cost_price' => 10,
            'total_quantity' => 100,
            'remaining_quantity' => 100,
        ]);

        FactoryPayment::create([
            'factory_id' => $factory->id,
            'amount' => 400,
            'payment_date' => '2026-01-10',
        ]);

        $response = $this->getJson('/api/reports/factories');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.rows.0.name', 'Report Factory')
            ->assertJsonPath('data.rows.0.total_qty', 100)
            ->assertJsonPath('data.rows.0.total_purchased', 1000)
            ->assertJsonPath('data.rows.0.total_paid', 400)
            ->assertJsonPath('data.rows.0.total_due', 600)
            ->assertJsonPath('data.summary.total_factories', 1)
            ->assertJsonPath('data.summary.total_qty', 100)
            ->assertJsonPath('data.summary.total_purchased', 1000)
            ->assertJsonPath('data.summary.total_paid', 400)
            ->assertJsonPath('data.summary.total_due', 600);
    }

    public function test_sales_report_returns_invoice_totals(): void
    {
        $customer = Customer::create(['name' => 'Report Customer']);

        $sale = Sale::create([
            'invoice_number' => 'INV-REPORT-1',
            'customer_id' => $customer->id,
            'sale_date' => '2026-01-10',
            'total_amount' => 500,
            'paid_amount' => 300,
            'due_amount' => 200,
        ]);

        $sale->items()->create([
            'design_item_id' => $this->createDesignItem(),
            'quantity' => 5,
            'selling_price' => 100,
            'total_amount' => 500,
        ]);

        $response = $this->getJson('/api/reports/sales');

        $response->assertOk()
            ->assertJsonPath('data.rows.0.invoice_number', 'INV-REPORT-1')
            ->assertJsonPath('data.rows.0.customer_name', 'Report Customer')
            ->assertJsonPath('data.rows.0.total_qty', 5)
            ->assertJsonPath('data.rows.0.total_amount', 500)
            ->assertJsonPath('data.rows.0.paid_amount', 300)
            ->assertJsonPath('data.rows.0.due_amount', 200)
            ->assertJsonPath('data.summary.total_sales', 1)
            ->assertJsonPath('data.summary.total_qty', 5)
            ->assertJsonPath('data.summary.total_amount', 500)
            ->assertJsonPath('data.summary.total_paid', 300)
            ->assertJsonPath('data.summary.total_due', 200);
    }

    public function test_sales_report_filters_by_date_and_customer(): void
    {
        $customer = Customer::create(['name' => 'Filtered Customer']);
        $otherCustomer = Customer::create(['name' => 'Other Customer']);

        Sale::create([
            'invoice_number' => 'INV-INSIDE',
            'customer_id' => $customer->id,
            'sale_date' => '2026-01-10',
            'total_amount' => 100,
            'paid_amount' => 100,
            'due_amount' => 0,
        ]);

        Sale::create([
            'invoice_number' => 'INV-OUTSIDE',
            'customer_id' => $customer->id,
            'sale_date' => '2026-02-10',
            'total_amount' => 100,
            'paid_amount' => 100,
            'due_amount' => 0,
        ]);

        Sale::create([
            'invoice_number' => 'INV-OTHER',
            'customer_id' => $otherCustomer->id,
            'sale_date' => '2026-01-12',
            'total_amount' => 100,
            'paid_amount' => 100,
            'due_amount' => 0,
        ]);

        $this->getJson("/api/reports/sales?from=2026-01-01&to=2026-01-31&customer_id={$customer->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data.rows')
            ->assertJsonPath('data.rows.0.invoice_number', 'INV-INSIDE');
    }

    public function test_customers_report_returns_customer_balances(): void
    {
        $customer = Customer::create([
            'name' => 'Balance Customer',
            'phone' => '0788888888',
        ]);

        $sale = Sale::create([
            'invoice_number' => 'INV-BALANCE',
            'customer_id' => $customer->id,
            'sale_date' => '2026-01-10',
            'total_amount' => 800,
            'paid_amount' => 500,
            'due_amount' => 300,
        ]);

        $sale->items()->create([
            'design_item_id' => $this->createDesignItem(),
            'quantity' => 8,
            'selling_price' => 100,
            'total_amount' => 800,
        ]);

        $response = $this->getJson('/api/reports/customers');

        $response->assertOk()
            ->assertJsonPath('data.rows.0.name', 'Balance Customer')
            ->assertJsonPath('data.rows.0.sales_count', 1)
            ->assertJsonPath('data.rows.0.total_qty', 8)
            ->assertJsonPath('data.rows.0.total_amount', 800)
            ->assertJsonPath('data.rows.0.paid_amount', 500)
            ->assertJsonPath('data.rows.0.total_due', 300)
            ->assertJsonPath('data.summary.total_customers', 1)
            ->assertJsonPath('data.summary.total_due', 300);
    }

    public function test_customers_report_can_filter_only_debtors(): void
    {
        $debtor = Customer::create(['name' => 'Debtor Customer']);
        $settled = Customer::create(['name' => 'Settled Customer']);

        Sale::create([
            'invoice_number' => 'INV-DEBTOR',
            'customer_id' => $debtor->id,
            'sale_date' => '2026-01-10',
            'total_amount' => 500,
            'paid_amount' => 200,
            'due_amount' => 300,
        ]);

        Sale::create([
            'invoice_number' => 'INV-SETTLED',
            'customer_id' => $settled->id,
            'sale_date' => '2026-01-11',
            'total_amount' => 500,
            'paid_amount' => 500,
            'due_amount' => 0,
        ]);

        $this->getJson('/api/reports/customers?only_due=1')
            ->assertOk()
            ->assertJsonCount(1, 'data.rows')
            ->assertJsonPath('data.rows.0.name', 'Debtor Customer')
            ->assertJsonPath('data.rows.0.total_due', 300)
            ->assertJsonPath('data.summary.total_customers', 1)
            ->assertJsonPath('data.summary.total_due', 300);

        $this->getJson('/api/reports/customers')
            ->assertOk()
            ->assertJsonCount(2, 'data.rows');
    }

    public function test_expenses_report_returns_category_breakdown(): void
    {
        $rent = ExpenseCategory::create(['name' => 'Rent']);
        $salary = ExpenseCategory::create(['name' => 'Salary']);

        Expense::create([
            'expense_category_id' => $rent->id,
            'amount' => 50,
            'expense_date' => '2026-01-05',
            'description' => 'Shop rent',
        ]);

        Expense::create([
            'expense_category_id' => $salary->id,
            'amount' => 150,
            'expense_date' => '2026-01-06',
            'description' => 'Staff salary',
        ]);

        $response = $this->getJson('/api/reports/expenses');

        $response->assertOk()
            ->assertJsonPath('data.summary.total_expenses', 2)
            ->assertJsonPath('data.summary.total_amount', 200)
            ->assertJsonPath('data.by_category.0.category_name', 'Salary')
            ->assertJsonPath('data.by_category.0.total_amount', 150)
            ->assertJsonPath('data.by_category.1.category_name', 'Rent');
    }

    public function test_business_reports_can_be_exported_as_pdf(): void
    {
        foreach (['factories', 'sales', 'customers', 'expenses'] as $report) {
            $response = $this->get("/api/reports/{$report}/pdf");

            $response->assertOk();
            $response->assertHeader('Content-Type', 'application/pdf');
            $response->assertHeader('Content-Disposition');

            $this->assertStringStartsWith('%PDF', $response->getContent());
        }
    }

    private function createDesignItem(): int
    {
        $designType = Design::create(['name' => 'Report Type']);

        return DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Report Design',
        ])->id;
    }
}
