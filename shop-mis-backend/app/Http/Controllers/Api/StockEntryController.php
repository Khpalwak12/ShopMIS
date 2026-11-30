<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockEntry;
use App\Models\Design;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockEntryController extends Controller
{
    public function index()
    {
        $entries = StockEntry::with([
            'factory',
            'items.design',
            'items.colors.color'
        ])
            ->latest('entry_date')
            ->latest('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $entries,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'factory_id' => 'required|exists:factories,id',
            'bill_number' => 'required|string|max:255',
            'entry_date' => 'required|date',
            'notes' => 'nullable|string',

            'items' => 'required|array|min:1',

            'items.*.design_id' => 'required|exists:designs,id',
            'items.*.cost_price' => 'required|numeric|min:0',
            'items.*.total_quantity' => 'required|integer|min:1',

            'items.*.colors' => 'required|array|min:1',
            'items.*.colors.*.color_id' => 'required|exists:colors,id',
            'items.*.colors.*.quantity' => 'required|integer|min:1',
        ]);

        $stockEntry = DB::transaction(function () use ($validated) {

            /*
             * Check that the selected designs belong
             * to the selected factory.
             */
            foreach ($validated['items'] as $item) {
                $design = Design::findOrFail($item['design_id']);

                if ((int) $design->factory_id !== (int) $validated['factory_id']) {
                    abort(422, 'Selected design does not belong to the selected factory.');
                }

                /*
                 * Check color quantity total.
                 */
                $colorQuantity = collect($item['colors'])
                    ->sum('quantity');

                if ($colorQuantity !== (int) $item['total_quantity']) {
                    abort(
                        422,
                        "Color quantities must equal total quantity for design ID {$item['design_id']}."
                    );
                }

                /*
                 * Check duplicate colors inside the same item.
                 */
                $colorIds = collect($item['colors'])
                    ->pluck('color_id');

                if ($colorIds->count() !== $colorIds->unique()->count()) {
                    abort(
                        422,
                        "The same color cannot be added more than once for one design."
                    );
                }
            }

            /*
             * Create stock entry.
             */
            $stockEntry = StockEntry::create([
                'factory_id' => $validated['factory_id'],
                'bill_number' => $validated['bill_number'],
                'entry_date' => $validated['entry_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            /*
             * Create batches.
             */
            foreach ($validated['items'] as $item) {

                $stockItem = $stockEntry->items()->create([
                    'design_id' => $item['design_id'],
                    'cost_price' => $item['cost_price'],
                    'total_quantity' => $item['total_quantity'],
                    'remaining_quantity' => $item['total_quantity'],
                ]);

                /*
                 * Create batch colors.
                 */
                foreach ($item['colors'] as $color) {

                    $stockItem->colors()->create([
                        'color_id' => $color['color_id'],
                        'quantity' => $color['quantity'],
                        'remaining_quantity' => $color['quantity'],
                    ]);
                }
            }

            return $stockEntry;
        });

        return response()->json([
            'success' => true,
            'message' => 'Stock entry created successfully.',
            'data' => $stockEntry->load([
                'factory',
                'items.design',
                'items.colors.color'
            ]),
        ], 201);
    }

    public function show(StockEntry $stockEntry)
    {
        $stockEntry->load([
            'factory',
            'items.design',
            'items.colors.color'
        ]);

        return response()->json([
            'success' => true,
            'data' => $stockEntry,
        ]);
    }

    public function update(Request $request, StockEntry $stockEntry)
    {
        return response()->json([
            'success' => false,
            'message' => 'Stock entries cannot be edited after creation. Use a stock adjustment process instead.',
        ], 422);
    }

    public function destroy(StockEntry $stockEntry)
    {
        return response()->json([
            'success' => false,
            'message' => 'Stock entries cannot be deleted after creation.',
        ], 422);
    }
}