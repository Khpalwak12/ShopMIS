<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Expense;
use App\Models\Factory;
use App\Models\Sale;
use App\Models\StockEntry;
use App\Models\StockEntryItem;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function factories(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->buildFactoriesReport($request),
        ]);
    }

    public function factoriesPdf(Request $request): Response
    {
        $data = $this->buildFactoriesReport($request);

        return $this->renderReportPdf(
            'Factories Report',
            'factories-report-'.now()->format('Y-m-d').'.pdf',
            [
                ['label' => 'Total Factories', 'value' => number_format($data['summary']['total_factories'])],
                ['label' => 'Total Quantity', 'value' => number_format($data['summary']['total_qty'])],
                ['label' => 'Total Purchased', 'value' => number_format($data['summary']['total_purchased'], 2)],
                ['label' => 'Total Paid', 'value' => number_format($data['summary']['total_paid'], 2)],
                ['label' => 'Total Due', 'value' => number_format($data['summary']['total_due'], 2)],
            ],
            [
                ['key' => 'name', 'label' => 'Factory', 'type' => 'text'],
                ['key' => 'phone', 'label' => 'Phone', 'type' => 'text'],
                ['key' => 'entries_count', 'label' => 'Entries', 'type' => 'int', 'align' => 'right'],
                ['key' => 'total_qty', 'label' => 'Total Qty', 'type' => 'int', 'align' => 'right'],
                ['key' => 'total_purchased', 'label' => 'Purchased', 'type' => 'money', 'align' => 'right'],
                ['key' => 'total_paid', 'label' => 'Paid', 'type' => 'money', 'align' => 'right'],
                ['key' => 'total_due', 'label' => 'Due', 'type' => 'money', 'align' => 'right'],
            ],
            $data['rows']
        );
    }

    public function sales(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->buildSalesReport($request),
        ]);
    }

    public function salesPdf(Request $request): Response
    {
        $data = $this->buildSalesReport($request);

        return $this->renderReportPdf(
            'Sales Report',
            'sales-report-'.now()->format('Y-m-d').'.pdf',
            [
                ['label' => 'Total Invoices', 'value' => number_format($data['summary']['total_sales'])],
                ['label' => 'Total Quantity', 'value' => number_format($data['summary']['total_qty'])],
                ['label' => 'Total Amount', 'value' => number_format($data['summary']['total_amount'], 2)],
                ['label' => 'Total Paid', 'value' => number_format($data['summary']['total_paid'], 2)],
                ['label' => 'Total Due', 'value' => number_format($data['summary']['total_due'], 2)],
            ],
            [
                ['key' => 'invoice_number', 'label' => 'Invoice', 'type' => 'text'],
                ['key' => 'sale_date', 'label' => 'Date', 'type' => 'text'],
                ['key' => 'customer_name', 'label' => 'Customer', 'type' => 'text'],
                ['key' => 'total_qty', 'label' => 'Qty', 'type' => 'int', 'align' => 'right'],
                ['key' => 'total_amount', 'label' => 'Total', 'type' => 'money', 'align' => 'right'],
                ['key' => 'paid_amount', 'label' => 'Paid', 'type' => 'money', 'align' => 'right'],
                ['key' => 'due_amount', 'label' => 'Due', 'type' => 'money', 'align' => 'right'],
            ],
            $data['rows'],
            $this->dateMeta($request)
        );
    }

    public function customers(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->buildCustomersReport($request),
        ]);
    }

    public function customersPdf(Request $request): Response
    {
        $data = $this->buildCustomersReport($request);

        return $this->renderReportPdf(
            'Customers Report',
            'customers-report-'.now()->format('Y-m-d').'.pdf',
            [
                ['label' => 'Total Customers', 'value' => number_format($data['summary']['total_customers'])],
                ['label' => 'Total Quantity', 'value' => number_format($data['summary']['total_qty'])],
                ['label' => 'Total Sales', 'value' => number_format($data['summary']['total_amount'], 2)],
                ['label' => 'Total Paid', 'value' => number_format($data['summary']['total_paid'], 2)],
                ['label' => 'Total Due', 'value' => number_format($data['summary']['total_due'], 2)],
            ],
            [
                ['key' => 'name', 'label' => 'Customer', 'type' => 'text'],
                ['key' => 'phone', 'label' => 'Phone', 'type' => 'text'],
                ['key' => 'sales_count', 'label' => 'Invoices', 'type' => 'int', 'align' => 'right'],
                ['key' => 'total_qty', 'label' => 'Total Qty', 'type' => 'int', 'align' => 'right'],
                ['key' => 'total_amount', 'label' => 'Total Sales', 'type' => 'money', 'align' => 'right'],
                ['key' => 'paid_amount', 'label' => 'Paid', 'type' => 'money', 'align' => 'right'],
                ['key' => 'total_due', 'label' => 'Due', 'type' => 'money', 'align' => 'right'],
            ],
            $data['rows'],
            $request->boolean('only_due')
                ? ['Only customers with an outstanding balance']
                : []
        );
    }

    public function expenses(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->buildExpensesReport($request),
        ]);
    }

    public function expensesPdf(Request $request): Response
    {
        $data = $this->buildExpensesReport($request);

        return $this->renderReportPdf(
            'Expenses Report',
            'expenses-report-'.now()->format('Y-m-d').'.pdf',
            [
                ['label' => 'Total Expenses', 'value' => number_format($data['summary']['total_expenses'])],
                ['label' => 'Total Amount', 'value' => number_format($data['summary']['total_amount'], 2)],
            ],
            [
                ['key' => 'expense_date', 'label' => 'Date', 'type' => 'text'],
                ['key' => 'category_name', 'label' => 'Category', 'type' => 'text'],
                ['key' => 'description', 'label' => 'Description', 'type' => 'text'],
                ['key' => 'amount', 'label' => 'Amount', 'type' => 'money', 'align' => 'right'],
            ],
            $data['rows'],
            $this->dateMeta($request),
            [
                'title' => 'Expenses by Category',
                'columns' => [
                    ['key' => 'category_name', 'label' => 'Category', 'type' => 'text'],
                    ['key' => 'count', 'label' => 'Expenses', 'type' => 'int', 'align' => 'right'],
                    ['key' => 'total_amount', 'label' => 'Total Amount', 'type' => 'money', 'align' => 'right'],
                ],
                'rows' => $data['by_category'],
            ]
        );
    }

    /**
     * @return array{rows: array<int, array<string, mixed>>, summary: array<string, int|float>}
     */
    private function buildFactoriesReport(Request $request): array
    {
        $search = $request->string('search')->trim()->toString();

        $rows = Factory::query()
            ->withSum('payments as total_paid', 'amount')
            ->addSelect([
                'total_purchased' => StockEntryItem::query()
                    ->selectRaw(
                        'COALESCE(SUM(stock_entry_items.cost_price * stock_entry_items.total_quantity), 0)'
                    )
                    ->join(
                        'stock_entries',
                        'stock_entries.id',
                        '=',
                        'stock_entry_items.stock_entry_id'
                    )
                    ->whereColumn(
                        'stock_entries.factory_id',
                        'factories.id'
                    ),
                'total_qty' => StockEntryItem::query()
                    ->selectRaw(
                        'COALESCE(SUM(stock_entry_items.total_quantity), 0)'
                    )
                    ->join(
                        'stock_entries',
                        'stock_entries.id',
                        '=',
                        'stock_entry_items.stock_entry_id'
                    )
                    ->whereColumn(
                        'stock_entries.factory_id',
                        'factories.id'
                    ),
                'entries_count' => StockEntry::query()
                    ->selectRaw('COUNT(*)')
                    ->whereColumn(
                        'stock_entries.factory_id',
                        'factories.id'
                    ),
            ])
            ->when($search !== '', fn (Builder $query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->get()
            ->map(function (Factory $factory): array {
                $totalPurchased = round((float) $factory->total_purchased, 2);
                $totalPaid = round((float) ($factory->total_paid ?? 0), 2);

                return [
                    'id' => $factory->id,
                    'name' => $factory->name,
                    'phone' => $factory->phone,
                    'entries_count' => (int) ($factory->entries_count ?? 0),
                    'total_qty' => (int) ($factory->total_qty ?? 0),
                    'total_purchased' => $totalPurchased,
                    'total_paid' => $totalPaid,
                    'total_due' => round(max(0, $totalPurchased - $totalPaid), 2),
                ];
            })
            ->values()
            ->all();

        $collection = collect($rows);

        return [
            'rows' => $rows,
            'summary' => [
                'total_factories' => $collection->count(),
                'total_qty' => (int) $collection->sum('total_qty'),
                'total_purchased' => round((float) $collection->sum('total_purchased'), 2),
                'total_paid' => round((float) $collection->sum('total_paid'), 2),
                'total_due' => round((float) $collection->sum('total_due'), 2),
            ],
        ];
    }

    /**
     * @return array{rows: array<int, array<string, mixed>>, summary: array<string, int|float>}
     */
    private function buildSalesReport(Request $request): array
    {
        $search = $request->string('search')->trim()->toString();
        $from = $request->string('from')->trim()->toString();
        $to = $request->string('to')->trim()->toString();
        $customerId = $request->integer('customer_id');

        $rows = Sale::query()
            ->with('customer:id,name')
            ->withSum('items as total_qty', 'quantity')
            ->when($from !== '', fn (Builder $query) => $query->whereDate('sale_date', '>=', $from))
            ->when($to !== '', fn (Builder $query) => $query->whereDate('sale_date', '<=', $to))
            ->when($customerId > 0, fn (Builder $query) => $query->where('customer_id', $customerId))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $inner) use ($search) {
                    $inner->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function (Builder $customerQuery) use ($search) {
                            $customerQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('sale_date')
            ->latest('id')
            ->get()
            ->map(function (Sale $sale): array {
                return [
                    'id' => $sale->id,
                    'invoice_number' => $sale->invoice_number,
                    'sale_date' => $sale->sale_date?->format('Y-m-d'),
                    'customer_name' => $sale->customer?->name ?? 'Walk-in Customer',
                    'total_qty' => (int) ($sale->total_qty ?? 0),
                    'total_amount' => round((float) $sale->total_amount, 2),
                    'paid_amount' => round((float) $sale->paid_amount, 2),
                    'due_amount' => round((float) $sale->due_amount, 2),
                ];
            })
            ->values()
            ->all();

        $collection = collect($rows);

        return [
            'rows' => $rows,
            'summary' => [
                'total_sales' => $collection->count(),
                'total_qty' => (int) $collection->sum('total_qty'),
                'total_amount' => round((float) $collection->sum('total_amount'), 2),
                'total_paid' => round((float) $collection->sum('paid_amount'), 2),
                'total_due' => round((float) $collection->sum('due_amount'), 2),
            ],
        ];
    }

    /**
     * @return array{rows: array<int, array<string, mixed>>, summary: array<string, int|float>}
     */
    private function buildCustomersReport(Request $request): array
    {
        $search = $request->string('search')->trim()->toString();
        $onlyDue = $request->boolean('only_due');

        $rows = Customer::query()
            ->withSum('sales as total_amount', 'total_amount')
            ->withSum('sales as paid_amount', 'paid_amount')
            ->withSum('sales as total_due', 'due_amount')
            ->withCount('sales')
            ->addSelect([
                'total_qty' => DB::table('sale_items')
                    ->selectRaw('COALESCE(SUM(sale_items.quantity), 0)')
                    ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
                    ->whereColumn('sales.customer_id', 'customers.id'),
            ])
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $inner) use ($search) {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->get()
            ->map(function (Customer $customer): array {
                return [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'phone' => $customer->phone,
                    'sales_count' => (int) ($customer->sales_count ?? 0),
                    'total_qty' => (int) ($customer->total_qty ?? 0),
                    'total_amount' => round((float) ($customer->total_amount ?? 0), 2),
                    'paid_amount' => round((float) ($customer->paid_amount ?? 0), 2),
                    'total_due' => round((float) ($customer->total_due ?? 0), 2),
                ];
            })
            ->when($onlyDue, fn ($customers) => $customers
                ->filter(fn (array $customer): bool => (float) $customer['total_due'] > 0)
                ->values())
            ->values()
            ->all();

        $collection = collect($rows);

        return [
            'rows' => $rows,
            'summary' => [
                'total_customers' => $collection->count(),
                'total_qty' => (int) $collection->sum('total_qty'),
                'total_amount' => round((float) $collection->sum('total_amount'), 2),
                'total_paid' => round((float) $collection->sum('paid_amount'), 2),
                'total_due' => round((float) $collection->sum('total_due'), 2),
            ],
        ];
    }

    /**
     * @return array{
     *     rows: array<int, array<string, mixed>>,
     *     by_category: array<int, array<string, mixed>>,
     *     summary: array<string, int|float>
     * }
     */
    private function buildExpensesReport(Request $request): array
    {
        $search = $request->string('search')->trim()->toString();
        $from = $request->string('from')->trim()->toString();
        $to = $request->string('to')->trim()->toString();
        $categoryId = $request->integer('expense_category_id');

        $rows = Expense::query()
            ->with('category:id,name')
            ->when($from !== '', fn (Builder $query) => $query->whereDate('expense_date', '>=', $from))
            ->when($to !== '', fn (Builder $query) => $query->whereDate('expense_date', '<=', $to))
            ->when($categoryId > 0, fn (Builder $query) => $query->where('expense_category_id', $categoryId))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $inner) use ($search) {
                    $inner->where('description', 'like', "%{$search}%")
                        ->orWhereHas('category', function (Builder $categoryQuery) use ($search) {
                            $categoryQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('expense_date')
            ->latest('id')
            ->get()
            ->map(function (Expense $expense): array {
                return [
                    'id' => $expense->id,
                    'expense_date' => $expense->expense_date?->format('Y-m-d'),
                    'category_name' => $expense->category?->name ?? '-',
                    'description' => $expense->description,
                    'amount' => round((float) $expense->amount, 2),
                ];
            })
            ->values()
            ->all();

        $collection = collect($rows);

        $byCategory = $collection
            ->groupBy('category_name')
            ->map(function ($items, $category): array {
                return [
                    'category_name' => $category,
                    'count' => $items->count(),
                    'total_amount' => round((float) $items->sum('amount'), 2),
                ];
            })
            ->sortByDesc('total_amount')
            ->values()
            ->all();

        return [
            'rows' => $rows,
            'by_category' => $byCategory,
            'summary' => [
                'total_expenses' => $collection->count(),
                'total_amount' => round((float) $collection->sum('amount'), 2),
            ],
        ];
    }

    /**
     * @return array<int, string>
     */
    private function dateMeta(Request $request): array
    {
        $meta = [];

        $from = $request->string('from')->trim()->toString();
        $to = $request->string('to')->trim()->toString();

        if ($from !== '') {
            $meta[] = "From: {$from}";
        }

        if ($to !== '') {
            $meta[] = "To: {$to}";
        }

        return $meta;
    }

    /**
     * @param  array<int, array{label: string, value: string}>  $summary
     * @param  array<int, array<string, mixed>>  $columns
     * @param  array<int, array<string, mixed>>  $rows
     * @param  array<int, string>  $meta
     * @param  array<string, mixed>|null  $secondary
     */
    private function renderReportPdf(
        string $title,
        string $filename,
        array $summary,
        array $columns,
        array $rows,
        array $meta = [],
        ?array $secondary = null
    ): Response {
        return Pdf::loadView('reports.generic-report-pdf', [
            'title' => $title,
            'summary' => $summary,
            'columns' => $columns,
            'rows' => $rows,
            'meta' => $meta,
            'secondary' => $secondary,
            'generatedAt' => now()->format('Y-m-d H:i'),
        ])
            ->setPaper('a4', 'landscape')
            ->download($filename);
    }
}
