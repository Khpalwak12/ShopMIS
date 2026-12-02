<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Expense;
use App\Models\FactoryPayment;
use App\Models\Payment;
use App\Models\Sale;
use App\Models\StockEntryItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $from = $request->input(
            'from',
            now()->startOfMonth()->toDateString()
        );

        $to = $request->input(
            'to',
            now()->toDateString()
        );

        /*
         * Sales
         */
        $sales = Sale::whereBetween('sale_date', [
            $from.' 00:00:00',
            $to.' 23:59:59',
        ]);

        $totalSales = $sales->sum('total_amount');
        $totalPaid = $sales->sum('paid_amount');
        $totalDue = $sales->sum('due_amount');

        /*
         * Expenses
         */
        $totalExpenses = Expense::whereBetween(
            'expense_date',
            [$from, $to]
        )->sum('amount');

        /*
         * Current Stock
         */
        $totalStock = StockEntryItem::sum(
            'remaining_quantity'
        );

        /*
         * Factory Payables
         */
        $totalFactoryPurchased = (float) StockEntryItem::query()
            ->selectRaw(
                'COALESCE(SUM(cost_price * total_quantity), 0) as total'
            )
            ->value('total');

        $totalFactoryPaid = FactoryPayment::sum('amount');

        $totalFactoryDue = max(
            0,
            round(
                (float) $totalFactoryPurchased -
                (float) $totalFactoryPaid,
                2
            )
        );

        /*
         * Customers
         */
        $totalCustomers = Customer::count();

        $customersWithDue = Customer::whereHas(
            'sales',
            function ($query) {
                $query->where('due_amount', '>', 0);
            }
        )->count();

        /*
         * Recent Sales
         */
        $recentSales = Sale::with('customer')
            ->latest('sale_date')
            ->limit(5)
            ->get();

        /*
         * Recent Payments
         */
        $recentPayments = Payment::with([
            'customer',
            'sale',
        ])
            ->latest('payment_date')
            ->limit(5)
            ->get();

        /*
         * Recent Expenses
         */
        $recentExpenses = Expense::with('category')
            ->latest('expense_date')
            ->limit(5)
            ->get();

        /*
         * Low Stock
         */
        $lowStock = DB::table('design_items')
            ->join(
                'stock_entry_items',
                'design_items.id',
                '=',
                'stock_entry_items.design_item_id'
            )
            ->select(
                'design_items.id',
                'design_items.name',
                DB::raw(
                    'SUM(stock_entry_items.remaining_quantity) as remaining_quantity'
                )
            )
            ->groupBy(
                'design_items.id',
                'design_items.name'
            )
            ->having(
                'remaining_quantity',
                '<=',
                10
            )
            ->orderBy(
                'remaining_quantity'
            )
            ->limit(10)
            ->get();

        /*
         * Calculate COGS from allocations.
         */
        $costOfGoodsSold = DB::table(
            'sale_item_allocations'
        )
            ->join(
                'sale_items',
                'sale_item_allocations.sale_item_id',
                '=',
                'sale_items.id'
            )
            ->join(
                'sales',
                'sale_items.sale_id',
                '=',
                'sales.id'
            )
            ->whereBetween('sales.sale_date', [
                $from.' 00:00:00',
                $to.' 23:59:59',
            ])
            ->sum(
                'sale_item_allocations.cost_amount'
            );

        $grossProfit =
            $totalSales - $costOfGoodsSold;

        $netProfit =
            $grossProfit - $totalExpenses;

        return response()->json([
            'success' => true,

            'data' => [
                'period' => [
                    'from' => $from,
                    'to' => $to,
                ],

                'summary' => [
                    'total_sales' => $totalSales,
                    'total_paid' => $totalPaid,
                    'total_due' => $totalDue,

                    'total_expenses' => $totalExpenses,

                    'total_factory_purchased' => round(
                        $totalFactoryPurchased,
                        2
                    ),

                    'total_factory_paid' => round(
                        (float) $totalFactoryPaid,
                        2
                    ),

                    'total_factory_due' => $totalFactoryDue,

                    'total_stock' => $totalStock,

                    'total_customers' => $totalCustomers,

                    'customers_with_due' => $customersWithDue,

                    'cost_of_goods_sold' => $costOfGoodsSold,

                    'gross_profit' => $grossProfit,

                    'net_profit' => $netProfit,
                ],

                'recent_sales' => $recentSales,

                'recent_payments' => $recentPayments,

                'recent_expenses' => $recentExpenses,

                'low_stock' => $lowStock,
            ],
        ]);
    }
}
