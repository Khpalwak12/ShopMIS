<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DesignItem;
use App\Models\SaleItemAllocation;
use App\Models\StockEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockEntryController extends Controller
{
    private const WITH_RELATIONS = [
        'factory',
        'items.designItem.designType',
        'items.colors.color',
    ];

    public function index(): JsonResponse
    {
        $entries = StockEntry::with(self::WITH_RELATIONS)
            ->latest('entry_date')
            ->latest('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $entries,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateStockEntry($request);

        $stockEntry = DB::transaction(function () use ($validated) {
            $this->validateItems($validated['items']);

            $stockEntry = StockEntry::create([
                'factory_id' => $validated['factory_id'],
                'bill_number' => $validated['bill_number'],
                'entry_date' => $validated['entry_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $this->createItems($stockEntry, $validated['items']);

            return $stockEntry;
        });

        return response()->json([
            'success' => true,
            'message' => 'Stock entry created successfully.',
            'data' => $stockEntry->load(self::WITH_RELATIONS),
        ], 201);
    }

    public function show(StockEntry $stockEntry): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $stockEntry->load(self::WITH_RELATIONS),
        ]);
    }

    public function update(Request $request, StockEntry $stockEntry): JsonResponse
    {
        $validated = $this->validateStockEntry($request);

        DB::transaction(function () use ($validated, $stockEntry) {
            $this->validateItems($validated['items']);

            $stockEntry->update([
                'factory_id' => $validated['factory_id'],
                'bill_number' => $validated['bill_number'],
                'entry_date' => $validated['entry_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $itemIds = $stockEntry->items()->pluck('id');

            if ($itemIds->isNotEmpty()) {
                SaleItemAllocation::whereIn(
                    'stock_entry_item_id',
                    $itemIds
                )->delete();
            }

            $stockEntry->items()->delete();

            $this->createItems($stockEntry, $validated['items']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Stock entry updated successfully.',
            'data' => $stockEntry->load(self::WITH_RELATIONS),
        ]);
    }

    public function destroy(StockEntry $stockEntry): JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => 'Stock entries cannot be deleted after creation.',
        ], 422);
    }

    private function validateStockEntry(Request $request): array
    {
        return $request->validate([
            'factory_id' => 'required|exists:factories,id',
            'bill_number' => 'required|string|max:255',
            'entry_date' => 'required|date',
            'notes' => 'nullable|string',

            'items' => 'required|array|min:1',

            'items.*.design_id' => 'required|exists:designs,id',
            'items.*.design_item_id' => 'required|exists:design_items,id',
            'items.*.cost_price' => 'required|numeric|min:0',
            'items.*.total_quantity' => 'required|integer|min:1',

            'items.*.colors' => 'required|array|min:1',
            'items.*.colors.*.color_id' => 'required|exists:colors,id',
            'items.*.colors.*.quantity' => 'required|integer|min:1',
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function validateItems(array $items): void
    {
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

            $colorQuantity = collect($item['colors'])
                ->sum('quantity');

            if ($colorQuantity !== (int) $item['total_quantity']) {
                abort(
                    422,
                    "Color quantities must equal total quantity for design ID {$item['design_item_id']}."
                );
            }

            $colorIds = collect($item['colors'])
                ->pluck('color_id');

            if ($colorIds->count() !== $colorIds->unique()->count()) {
                abort(
                    422,
                    'The same color cannot be added more than once for one design.'
                );
            }
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function createItems(StockEntry $stockEntry, array $items): void
    {
        foreach ($items as $item) {
            $stockItem = $stockEntry->items()->create([
                'design_item_id' => $item['design_item_id'],
                'cost_price' => $item['cost_price'],
                'total_quantity' => $item['total_quantity'],
                'remaining_quantity' => $item['total_quantity'],
            ]);

            foreach ($item['colors'] as $color) {
                $stockItem->colors()->create([
                    'color_id' => $color['color_id'],
                    'quantity' => $color['quantity'],
                    'remaining_quantity' => $color['quantity'],
                ]);
            }
        }
    }
}
