<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Sale;
use Illuminate\Http\JsonResponse;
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

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $payment = DB::transaction(function () use ($validated) {

            $sale = ! empty($validated['sale_id'])
                ? Sale::query()
                    ->lockForUpdate()
                    ->findOrFail($validated['sale_id'])
                : null;

            $this->validatePayment(
                $validated['customer_id'] ?? null,
                (float) $validated['amount'],
                $sale
            );

            if ($sale) {
                $this->applyPaymentToSale(
                    $sale,
                    (float) $validated['amount']
                );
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

    public function update(Request $request, Payment $payment): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $payment = DB::transaction(function () use ($validated, $payment) {

            $payment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            $oldSale = $payment->sale_id
                ? Sale::query()
                    ->lockForUpdate()
                    ->find($payment->sale_id)
                : null;

            $newSale = ! empty($validated['sale_id'])
                ? $this->lockSale(
                    (int) $validated['sale_id'],
                    $oldSale
                )
                : null;

            $this->validatePayment(
                $validated['customer_id'] ?? null,
                (float) $validated['amount'],
                $newSale,
                $oldSale && $newSale && $oldSale->is($newSale)
                    ? (float) $payment->amount
                    : 0.0
            );

            if ($oldSale) {
                $this->reversePaymentFromSale(
                    $oldSale,
                    (float) $payment->amount
                );
            }

            if ($newSale) {
                $this->applyPaymentToSale(
                    $newSale,
                    (float) $validated['amount']
                );
            }

            $payment->update([
                'customer_id' => $validated['customer_id'] ?? null,
                'sale_id' => $validated['sale_id'] ?? null,
                'amount' => $validated['amount'],
                'payment_date' => $validated['payment_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            return $payment;
        });

        return response()->json([
            'success' => true,
            'message' => 'Payment updated successfully.',
            'data' => $payment->load([
                'customer',
                'sale',
            ]),
        ]);
    }

    public function destroy(Payment $payment): JsonResponse
    {
        DB::transaction(function () use ($payment) {

            $payment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($payment->sale_id) {
                $sale = Sale::query()
                    ->lockForUpdate()
                    ->find($payment->sale_id);

                if ($sale) {
                    $this->reversePaymentFromSale(
                        $sale,
                        (float) $payment->amount
                    );
                }
            }

            $payment->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Payment deleted successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'customer_id' => 'nullable|exists:customers,id',

            'sale_id' => [
                'nullable',
                'exists:sales,id',
            ],

            'amount' => 'required|numeric|min:0.01',

            'payment_date' => 'required|date',

            'notes' => 'nullable|string',
        ];
    }

    private function lockSale(int $saleId, ?Sale $alreadyLocked): Sale
    {
        if ($alreadyLocked && (int) $alreadyLocked->id === $saleId) {
            return $alreadyLocked;
        }

        return Sale::query()
            ->lockForUpdate()
            ->findOrFail($saleId);
    }

    private function validatePayment(
        ?int $customerId,
        float $amount,
        ?Sale $sale,
        float $alreadyPaid = 0.0
    ): void {
        if (! $sale) {
            return;
        }

        /*
         * Payment must belong to the same customer
         * as the sale.
         */
        if (
            $sale->customer_id !== null &&
            (int) $customerId !== (int) $sale->customer_id
        ) {
            abort(
                422,
                'Payment customer does not match sale customer.'
            );
        }

        /*
         * Payment cannot be greater than the
         * remaining due amount.
         */
        $availableDue = (float) $sale->due_amount + $alreadyPaid;

        if ($amount > $availableDue + 0.00001) {
            abort(
                422,
                'Payment cannot be greater than the remaining due amount.'
            );
        }
    }

    private function applyPaymentToSale(Sale $sale, float $amount): void
    {
        $paidAmount = (float) $sale->paid_amount + $amount;

        $sale->paid_amount = $paidAmount;
        $sale->due_amount = (float) $sale->total_amount - $paidAmount;

        $sale->save();
    }

    private function reversePaymentFromSale(Sale $sale, float $amount): void
    {
        $paidAmount = max(
            0.0,
            (float) $sale->paid_amount - $amount
        );

        $sale->paid_amount = $paidAmount;
        $sale->due_amount = max(
            0.0,
            (float) $sale->total_amount - $paidAmount
        );

        $sale->save();
    }
}
