<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DesignItem;
use App\Models\Sale;
use App\Models\SaleItemAllocation;
use App\Models\StockEntryColor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    private const WITH_RELATIONS = [
        'customer',
        'items.designItem.designType',
        'items.colors.color',
        'items.allocations',
    ];

    public function index(): JsonResponse
    {
        $sales = Sale::with(self::WITH_RELATIONS)
            ->latest('sale_date')
            ->latest('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $sales,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateSale($request);

        $sale = DB::transaction(function () use ($validated) {

            $totalAmount = $this->validateItems(
                $validated['items']
            );

            $this->validatePaidAmount(
                $validated['paid_amount'],
                $totalAmount
            );

            /*
             * Generate bill number.
             */
            $invoiceNumber = $this->generateBillNumber();

            /*
             * Create Sale.
             */
            $sale = Sale::create([
                'invoice_number' => $invoiceNumber,
                'customer_id' => $validated['customer_id'] ?? null,
                'sale_date' => $validated['sale_date'],
                'total_amount' => $totalAmount,
                'paid_amount' => $validated['paid_amount'],
                'due_amount' => $totalAmount -
                    $validated['paid_amount'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $this->createItems($sale, $validated['items']);

            return $sale;
        });

        return response()->json([
            'success' => true,
            'message' => 'Sale created successfully.',
            'data' => $sale->load(self::WITH_RELATIONS),
        ], 201);
    }

    public function show(Sale $sale): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $sale->load(self::WITH_RELATIONS),
        ]);
    }

    public function update(Request $request, Sale $sale): JsonResponse
    {
        $validated = $this->validateSale($request);

        $sale = DB::transaction(function () use ($validated, $sale) {

            $totalAmount = $this->validateItems(
                $validated['items']
            );

            $this->validatePaidAmount(
                $validated['paid_amount'],
                $totalAmount
            );

            /*
             * Return the previously allocated stock.
             */
            $this->restoreStock($sale);

            $sale->update([
                'customer_id' => $validated['customer_id'] ?? null,
                'sale_date' => $validated['sale_date'],
                'total_amount' => $totalAmount,
                'paid_amount' => $validated['paid_amount'],
                'due_amount' => $totalAmount -
                    $validated['paid_amount'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $sale->items()->delete();

            $this->createItems($sale, $validated['items']);

            return $sale;
        });

        return response()->json([
            'success' => true,
            'message' => 'Sale updated successfully.',
            'data' => $sale->load(self::WITH_RELATIONS),
        ]);
    }

    public function destroy(Sale $sale): JsonResponse
    {
        DB::transaction(function () use ($sale) {
            $this->restoreStock($sale);

            $sale->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Sale deleted successfully.',
        ]);
    }

    private function generateBillNumber(): string
    {
        $lastNumber = Sale::query()
            ->lockForUpdate()
            ->pluck('invoice_number')
            ->map(function (mixed $invoiceNumber): int {
                return is_string($invoiceNumber) &&
                    ctype_digit($invoiceNumber)
                    ? (int) $invoiceNumber
                    : 0;
            })
            ->max();

        return (string) (((int) $lastNumber) + 1);
    }

    private function validateSale(Request $request): array
    {
        return $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'sale_date' => 'required|date',
            'paid_amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string',

            'items' => 'required|array|min:1',

            'items.*.design_id' => 'required|exists:designs,id',
            'items.*.design_item_id' => 'required|exists:design_items,id',
            'items.*.selling_price' => 'required|numeric|min:0',

            'items.*.colors' => 'required|array|min:1',
            'items.*.colors.*.color_id' => 'required|exists:colors,id',
            'items.*.colors.*.quantity' => 'required|integer|min:1',
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function validateItems(array $items): float
    {
        $totalAmount = 0;

        foreach ($items as $item) {

            $designItem = DesignItem::findOrFail(
                $item['design_item_id']
            );

            if (
                (int) $designItem->design_type_id !==
                (int) $item['design_id']
            ) {
                abort(
                    422,
                    'Selected Designs must belong to the selected Designs Type.'
                );
            }

            $quantity = collect($item['colors'])
                ->sum('quantity');

            if ($quantity <= 0) {
                abort(422, 'Sale quantity must be greater than zero.');
            }

            $totalAmount += $quantity * $item['selling_price'];

            /*
             * Check duplicate colors.
             */
            $colorIds = collect($item['colors'])
                ->pluck('color_id');

            if ($colorIds->count() !== $colorIds->unique()->count()) {
                abort(
                    422,
                    'The same color cannot be added more than once.'
                );
            }
        }

        return $totalAmount;
    }

    private function validatePaidAmount(
        mixed $paidAmount,
        float $totalAmount
    ): void {
        if ($paidAmount > $totalAmount) {
            abort(
                422,
                'Paid amount cannot be greater than total amount.'
            );
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function createItems(Sale $sale, array $items): void
    {
        foreach ($items as $item) {

            $quantity = collect($item['colors'])
                ->sum('quantity');

            $itemTotal = $quantity * $item['selling_price'];

            $saleItem = $sale->items()->create([
                'design_item_id' => $item['design_item_id'],
                'quantity' => $quantity,
                'selling_price' => $item['selling_price'],
                'total_amount' => $itemTotal,
            ]);

            /*
             * Process each color.
             */
            foreach ($item['colors'] as $color) {

                $colorId = $color['color_id'];
                $requiredQuantity = $color['quantity'];

                /*
                 * Save sale color.
                 */
                $saleItem->colors()->create([
                    'color_id' => $colorId,
                    'quantity' => $requiredQuantity,
                ]);

                /*
                 * FIFO allocation.
                 */
                $remainingToSell = $requiredQuantity;

                $stockColors = StockEntryColor::where(
                    'stock_entry_colors.color_id',
                    $colorId
                )
                    ->where(
                        'stock_entry_colors.remaining_quantity',
                        '>',
                        0
                    )
                    ->whereHas('stockEntryItem', function ($query) use ($item) {
                        $query->where(
                            'stock_entry_items.design_item_id',
                            $item['design_item_id']
                        );
                    })
                    ->with([
                        'stockEntryItem.stockEntry',
                    ])
                    ->join(
                        'stock_entry_items',
                        'stock_entry_colors.stock_entry_item_id',
                        '=',
                        'stock_entry_items.id'
                    )
                    ->join(
                        'stock_entries',
                        'stock_entry_items.stock_entry_id',
                        '=',
                        'stock_entries.id'
                    )
                    ->orderBy('stock_entries.entry_date')
                    ->orderBy('stock_entries.id')
                    ->select('stock_entry_colors.*')
                    ->lockForUpdate()
                    ->get();

                foreach ($stockColors as $stockColor) {

                    if ($remainingToSell <= 0) {
                        break;
                    }

                    $available = $stockColor->remaining_quantity;

                    $allocateQuantity = min(
                        $remainingToSell,
                        $available
                    );

                    $costPrice = $stockColor
                        ->stockEntryItem
                        ->cost_price;

                    $costAmount = $allocateQuantity * $costPrice;

                    /*
                     * Save FIFO allocation.
                     */
                    $saleItem->allocations()->create([
                        'stock_entry_item_id' => $stockColor->stock_entry_item_id,

                        'stock_entry_color_id' => $stockColor->id,

                        'quantity' => $allocateQuantity,

                        'cost_price' => $costPrice,

                        'cost_amount' => $costAmount,
                    ]);

                    /*
                     * Reduce color stock.
                     */
                    $stockColor->decrement(
                        'remaining_quantity',
                        $allocateQuantity
                    );

                    /*
                     * Reduce batch total stock.
                     */
                    $stockColor->stockEntryItem->decrement(
                        'remaining_quantity',
                        $allocateQuantity
                    );

                    $remainingToSell -= $allocateQuantity;
                }

                /*
                 * Not enough stock.
                 */
                if ($remainingToSell > 0) {
                    abort(
                        422,
                        "Insufficient stock for design ID {$item['design_item_id']} and color ID {$colorId}."
                    );
                }
            }
        }
    }

    private function restoreStock(Sale $sale): void
    {
        $allocations = SaleItemAllocation::whereHas(
            'saleItem',
            function ($query) use ($sale) {
                $query->where('sale_id', $sale->id);
            }
        )
            ->with('stockEntryColor.stockEntryItem')
            ->lockForUpdate()
            ->get();

        foreach ($allocations as $allocation) {
            $stockColor = $allocation->stockEntryColor;

            $stockColor->increment(
                'remaining_quantity',
                $allocation->quantity
            );

            $stockColor->stockEntryItem->increment(
                'remaining_quantity',
                $allocation->quantity
            );
        }
    }
}
