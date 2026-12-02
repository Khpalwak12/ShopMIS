<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Factory;
use App\Models\StockEntry;
use App\Models\StockEntryItem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FactoryController extends Controller
{
    public function index(): JsonResponse
    {
        $factories = $this->factoryTotalsQuery()
            ->latest()
            ->get()
            ->map(fn (Factory $factory): Factory => $this->applyTotals($factory));

        return response()->json([
            'success' => true,
            'data' => $factories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatedFactoryData($request);

        $factory = Factory::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Factory created successfully.',
            'data' => $this->findFactoryWithTotals($factory->id),
        ], 201);
    }

    public function show(Factory $factory): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->findFactoryWithTotals($factory->id),
        ]);
    }

    public function update(Request $request, Factory $factory): JsonResponse
    {
        $validated = $this->validatedFactoryData($request, $factory);

        $factory->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Factory updated successfully.',
            'data' => $this->findFactoryWithTotals($factory->id),
        ]);
    }

    public function destroy(Factory $factory): JsonResponse
    {
        if ($factory->stockEntries()->exists()) {
            return response()->json(
                [
                    'success' => false,
                    'message' => 'Factory cannot be deleted because it has stock entries.',
                ],
                422
            );
        }

        if ($factory->payments()->exists()) {
            return response()->json(
                [
                    'success' => false,
                    'message' => 'Factory cannot be deleted because it has payments.',
                ],
                422
            );
        }

        $factory->delete();

        return response()->json([
            'success' => true,
            'message' => 'Factory deleted successfully.',
        ]);
    }

    public function ledger(Factory $factory): JsonResponse
    {
        $factory = $this->findFactoryWithTotals($factory->id);

        $entries = StockEntry::query()
            ->where('factory_id', $factory->id)
            ->addSelect([
                'total_amount' => StockEntryItem::query()
                    ->selectRaw(
                        'COALESCE(SUM(stock_entry_items.cost_price * stock_entry_items.total_quantity), 0)'
                    )
                    ->whereColumn(
                        'stock_entry_items.stock_entry_id',
                        'stock_entries.id'
                    ),
            ])
            ->orderBy('entry_date')
            ->orderBy('id')
            ->get();

        /*
         * Allocate the money paid to the factory to the
         * oldest stock bills first (FIFO).
         */
        $remainingPaid = (float) $factory->total_paid;

        $entries->transform(
            function (StockEntry $entry) use (&$remainingPaid): StockEntry {
                $totalAmount = round(
                    (float) $entry->total_amount,
                    2
                );

                $paidAmount = round(
                    min($remainingPaid, $totalAmount),
                    2
                );

                $remainingPaid = round(
                    $remainingPaid - $paidAmount,
                    2
                );

                $entry->setAttribute(
                    'paid_amount',
                    $paidAmount
                );

                $entry->setAttribute(
                    'due_amount',
                    round($totalAmount - $paidAmount, 2)
                );

                return $entry;
            }
        );

        $payments = $factory->payments()
            ->latest('payment_date')
            ->latest('id')
            ->get();

        return response()->json([
            'success' => true,

            'data' => [
                'factory' => $factory,
                'stock_entries' => $entries,
                'payments' => $payments,
            ],
        ]);
    }

    private function factoryTotalsQuery(): Builder
    {
        return Factory::query()
            ->withSum('payments', 'amount')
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
            ]);
    }

    private function findFactoryWithTotals(int $factoryId): Factory
    {
        $factory = $this->factoryTotalsQuery()
            ->whereKey($factoryId)
            ->firstOrFail();

        return $this->applyTotals($factory);
    }

    private function applyTotals(Factory $factory): Factory
    {
        $totalPurchased = round(
            (float) $factory->total_purchased,
            2
        );

        $totalPaid = round(
            (float) ($factory->payments_sum_amount ?? 0),
            2
        );

        $factory->setAttribute(
            'total_purchased',
            $totalPurchased
        );

        $factory->setAttribute('total_paid', $totalPaid);

        $factory->setAttribute(
            'total_due',
            round(max(0, $totalPurchased - $totalPaid), 2)
        );

        $factory->offsetUnset('payments_sum_amount');

        return $factory;
    }

    private function validatedFactoryData(Request $request, ?Factory $factory = null): array
    {
        $uniqueName = Rule::unique('factories', 'name');

        if ($factory !== null) {
            $uniqueName->ignore($factory->id);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:255', $uniqueName],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.unique' => 'په یو نوم دوه Factories نشی زخیره کولای.',
        ]);
    }
}
