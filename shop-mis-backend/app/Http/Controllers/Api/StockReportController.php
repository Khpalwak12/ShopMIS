<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DesignItem;
use App\Models\Factory;
use App\Models\StockEntryColor;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class StockReportController extends Controller
{
    /**
     * Overall stock summary by design.
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->buildStockReport($request),
        ]);
    }

    /**
     * Download the filtered stock report as a PDF file.
     */
    public function exportPdf(Request $request): Response
    {
        $reports = $this->buildStockReport($request);

        $summary = [
            'total_stock' => $reports->sum('total_stock'),
            'sold_quantity' => $reports->sum('sold_quantity'),
            'remaining_stock' => $reports->sum('remaining_stock'),
        ];

        $factoryName = $request->filled('factory_id')
            ? Factory::whereKey($request->factory_id)->value('name')
            : null;

        $search = $request->string('search')->trim()->toString();

        return Pdf::loadView('reports.stock-report-pdf', [
            'reports' => $reports,
            'summary' => $summary,
            'factoryName' => $factoryName,
            'search' => $search !== '' ? $search : null,
            'generatedAt' => now()->format('Y-m-d H:i'),
        ])
            ->setPaper('a4', 'landscape')
            ->download('stock-report-'.now()->format('Y-m-d').'.pdf');
    }

    /**
     * Build the stock report rows used by both JSON and PDF responses.
     *
     * @return Collection<int, array{
     *     id: int,
     *     design_type_name: string|null,
     *     name: string,
     *     total_stock: int,
     *     remaining_stock: int,
     *     sold_quantity: int
     * }>
     */
    private function buildStockReport(Request $request): Collection
    {
        $query = DesignItem::query();

        if ($request->filled('factory_id')) {
            $query->whereHas(
                'stockEntryItems.stockEntry',
                function ($query) use ($request) {
                    $query->where(
                        'factory_id',
                        $request->factory_id
                    );
                }
            );
        }

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();

            $query->where('name', 'like', "%{$search}%");
        }

        $designItems = $query
            ->with('designType:id,name')
            ->withSum('stockEntryItems as total_stock', 'total_quantity')
            ->withSum('stockEntryItems as remaining_stock', 'remaining_quantity')
            ->orderBy('design_type_id')
            ->orderBy('name')
            ->get();

        return $designItems->map(function (DesignItem $designItem): array {

            $totalStock = (int) ($designItem->total_stock ?? 0);
            $remainingStock = (int) ($designItem->remaining_stock ?? 0);

            return [
                'id' => $designItem->id,

                'design_type_name' => $designItem->designType?->name,

                'name' => $designItem->name,

                'total_stock' => $totalStock,

                'remaining_stock' => $remainingStock,

                'sold_quantity' => $totalStock - $remainingStock,
            ];
        });
    }

    /**
     * Detailed stock of one design.
     */
    public function design(DesignItem $design): JsonResponse
    {
        $design->load([
            'stockEntryItems' => function ($query) {
                $query
                    ->with([
                        'stockEntry',
                        'colors.color',
                    ])
                    ->orderBy('id');
            },
        ]);

        $totalStock = $design->stockEntryItems->sum(
            'total_quantity'
        );

        $remainingStock = $design->stockEntryItems->sum(
            'remaining_quantity'
        );

        $soldQuantity = $totalStock - $remainingStock;

        /*
         * Color summary.
         */
        $colors = StockEntryColor::whereHas(
            'stockEntryItem',
            function ($query) use ($design) {
                $query->where('design_item_id', $design->id);
            }
        )
            ->join(
                'colors',
                'stock_entry_colors.color_id',
                '=',
                'colors.id'
            )
            ->select(
                'colors.id',
                'colors.name',
                DB::raw(
                    'SUM(stock_entry_colors.quantity) as total_quantity'
                ),
                DB::raw(
                    'SUM(stock_entry_colors.remaining_quantity) as remaining_quantity'
                )
            )
            ->groupBy(
                'colors.id',
                'colors.name'
            )
            ->orderBy('colors.name')
            ->get()
            ->map(function ($color) {

                $total = (int) $color->total_quantity;
                $remaining = (int) $color->remaining_quantity;

                return [
                    'color_id' => $color->id,
                    'color_name' => $color->name,

                    'total_quantity' => $total,

                    'remaining_quantity' => $remaining,

                    'sold_quantity' => $total - $remaining,
                ];
            });

        return response()->json([
            'success' => true,

            'data' => [
                'design' => $design,

                'summary' => [
                    'total_stock' => $totalStock,
                    'sold_quantity' => $soldQuantity,
                    'remaining_stock' => $remainingStock,
                ],

                'colors' => $colors,

                'batches' => $design->stockEntryItems,
            ],
        ]);
    }
}
