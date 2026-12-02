<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Factory;
use App\Models\FactoryPayment;
use App\Models\StockEntryItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FactoryPaymentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = FactoryPayment::with('factory');

        if ($request->filled('factory_id')) {
            $query->where(
                'factory_id',
                $request->factory_id
            );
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

            $factory = Factory::query()
                ->lockForUpdate()
                ->findOrFail($validated['factory_id']);

            $this->ensureAmountWithinDue(
                (float) $validated['amount'],
                $this->factoryDue($factory)
            );

            return FactoryPayment::create([
                'factory_id' => $factory->id,
                'amount' => $validated['amount'],
                'payment_date' => $validated['payment_date'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Factory payment recorded successfully.',
            'data' => $payment->load('factory'),
        ], 201);
    }

    public function show(FactoryPayment $factoryPayment): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $factoryPayment->load('factory'),
        ]);
    }

    public function update(
        Request $request,
        FactoryPayment $factoryPayment
    ): JsonResponse {
        $validated = $request->validate($this->rules());

        $factoryPayment = DB::transaction(function () use ($validated, $factoryPayment) {

            $factoryPayment = FactoryPayment::query()
                ->lockForUpdate()
                ->findOrFail($factoryPayment->id);

            $factory = Factory::query()
                ->lockForUpdate()
                ->findOrFail($validated['factory_id']);

            $availableDue = $this->factoryDue($factory);

            /*
             * The current payment is already deducted from
             * the due amount, so add it back when editing.
             */
            if (
                (int) $factoryPayment->factory_id ===
                (int) $factory->id
            ) {
                $availableDue += (float) $factoryPayment->amount;
            }

            $this->ensureAmountWithinDue(
                (float) $validated['amount'],
                $availableDue
            );

            $factoryPayment->update([
                'factory_id' => $factory->id,
                'amount' => $validated['amount'],
                'payment_date' => $validated['payment_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            return $factoryPayment;
        });

        return response()->json([
            'success' => true,
            'message' => 'Factory payment updated successfully.',
            'data' => $factoryPayment->load('factory'),
        ]);
    }

    public function destroy(FactoryPayment $factoryPayment): JsonResponse
    {
        $factoryPayment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Factory payment deleted successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'factory_id' => 'required|exists:factories,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'notes' => 'nullable|string',
        ];
    }

    private function factoryDue(Factory $factory): float
    {
        $totalPurchased = (float) StockEntryItem::query()
            ->join(
                'stock_entries',
                'stock_entries.id',
                '=',
                'stock_entry_items.stock_entry_id'
            )
            ->where('stock_entries.factory_id', $factory->id)
            ->selectRaw(
                'COALESCE(SUM(stock_entry_items.cost_price * stock_entry_items.total_quantity), 0) as total'
            )
            ->value('total');

        $totalPaid = (float) FactoryPayment::query()
            ->where('factory_id', $factory->id)
            ->sum('amount');

        return round(
            max(0, $totalPurchased - $totalPaid),
            2
        );
    }

    private function ensureAmountWithinDue(
        float $amount,
        float $due
    ): void {
        if ($amount > $due + 0.00001) {
            abort(
                422,
                'Payment cannot be greater than the factory remaining due amount.'
            );
        }
    }
}
