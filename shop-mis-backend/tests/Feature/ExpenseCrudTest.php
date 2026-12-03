<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class ExpenseCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_creates_an_expense_with_its_category(): void
    {
        $response = $this->postJson('/api/expenses', [
            'category_name' => 'Transport',
            'amount' => 150,
            'expense_date' => '2026-01-15',
            'description' => 'Fuel',
        ])->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Expense recorded successfully.')
            ->assertJsonPath('data.category.name', 'Transport')
            ->assertJsonPath('data.description', 'Fuel');

        $this->assertDatabaseHas('expense_categories', [
            'name' => 'Transport',
        ]);

        $this->assertDatabaseHas('expenses', [
            'id' => $response->json('data.id'),
            'amount' => 150,
            'description' => 'Fuel',
        ]);
    }

    public function test_updates_an_expense(): void
    {
        $category = ExpenseCategory::create(['name' => 'Rent']);

        $expense = Expense::create([
            'expense_category_id' => $category->id,
            'amount' => 500,
            'expense_date' => '2026-01-10',
            'description' => 'Old rent',
        ]);

        $response = $this->putJson("/api/expenses/{$expense->id}", [
            'category_name' => 'Utilities',
            'amount' => 300,
            'expense_date' => '2026-01-12',
            'description' => 'Electricity bill',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Expense updated successfully.')
            ->assertJsonPath('data.category.name', 'Utilities')
            ->assertJsonPath('data.amount', '300.00')
            ->assertJsonPath('data.description', 'Electricity bill');

        $this->assertDatabaseHas('expenses', [
            'id' => $expense->id,
            'amount' => 300,
            'description' => 'Electricity bill',
        ]);
    }

    public function test_deletes_an_expense(): void
    {
        $category = ExpenseCategory::create(['name' => 'Office']);

        $expense = Expense::create([
            'expense_category_id' => $category->id,
            'amount' => 80,
            'expense_date' => '2026-01-10',
        ]);

        $this->deleteJson("/api/expenses/{$expense->id}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Expense deleted successfully.');

        $this->assertModelMissing($expense);
    }
}
