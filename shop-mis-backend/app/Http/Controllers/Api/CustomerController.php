<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index()
    {
        $customers = Customer::withSum('sales', 'total_amount')
            ->withSum('sales', 'paid_amount')
            ->withSum('sales', 'due_amount')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $customers,
        ]);
    }

    public function show(Customer $customer)
    {
        $customer->load([
            'sales' => function ($query) {
                $query->latest('sale_date');
            },
            'sales.items.designItem',
            'sales.items.colors.color',
            'payments' => function ($query) {
                $query->latest('payment_date');
            },
        ]);

        $totalSales = $customer->sales->sum('total_amount');
        $totalPaid = $customer->sales->sum('paid_amount');
        $totalDue = $customer->sales->sum('due_amount');

        return response()->json([
            'success' => true,

            'data' => [
                'customer' => $customer,

                'summary' => [
                    'total_sales' => $totalSales,
                    'total_paid' => $totalPaid,
                    'total_due' => $totalDue,
                ],

                'sales' => $customer->sales,

                'payments' => $customer->payments,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $customer = Customer::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customer created successfully.',
            'data' => $customer,
        ], 201);
    }

    public function update(Request $request, Customer $customer)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $customer->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customer updated successfully.',
            'data' => $customer,
        ]);
    }

    public function destroy(Customer $customer)
    {
        if ($customer->sales()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Customer cannot be deleted because sales exist for this customer.',
            ], 422);
        }

        $customer->delete();

        return response()->json([
            'success' => true,
            'message' => 'Customer deleted successfully.',
        ]);
    }
}
