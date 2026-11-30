<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with([
            'customer',
            'sale',
        ]);

        if ($request->filled('customer_id')) {
            $query->where('customer_id', $request->customer_id);
        }

        $payments = $query
            ->latest('payment_date')
            ->latest('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',

            'sale_id' => [
                'nullable',
                'exists:sales,id',
            ],

            'amount' => 'required|numeric|min:0.01',

            'payment_date' => 'required|date',

            'notes' => 'nullable|string',
        ]);

        $payment = DB::transaction(function () use ($validated) {

            $sale = null;

            if (!empty($validated['sale_id'])) {

                $sale = Sale::lockForUpdate()
                    ->findOrFail($validated['sale_id']);

                /*
                 * Payment must belong to the same customer
                 * as the sale.
                 */
                if (
                    $sale->customer_id !== null &&
                    $validated['customer_id'] !== $sale->customer_id
                ) {
                    abort(
                        422,
                        'Payment customer does not match sale customer.'
                    );
                }

                /*
                 * Payment cannot be greater than
                 * remaining due amount.
                 */
                if ($validated['amount'] > $sale->due_amount) {
                    abort(
                        422,
                        'Payment cannot be greater than the remaining due amount.'
                    );
                }

                $sale->paid_amount += $validated['amount'];

                $sale->due_amount =
                    $sale->total_amount - $sale->paid_amount;

                $sale->save();
            }

            return Payment::create([
                'customer_id' => $validated['customer_id'] ?? null,
                'sale_id' => $validated['sale_id'] ?? null,
                'amount' => $validated['amount'],
                'payment_date' => $validated['payment_date'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Payment recorded successfully.',
            'data' => $payment->load([
                'customer',
                'sale',
            ]),
        ], 201);
    }

    public function show(Payment $payment)
    {
        return response()->json([
            'success' => true,
            'data' => $payment->load([
                'customer',
                'sale',
            ]),
        ]);
    }
}