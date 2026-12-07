<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\DesignItem;
use App\Models\Factory;
use App\Models\StockEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class StockReportPdfTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_stock_report_can_be_exported_as_pdf(): void
    {
        $designType = Design::create(['name' => 'Test Type']);

        DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Test Design',
        ]);

        $response = $this->get('/api/reports/stock/pdf');

        $response->assertOk();
        $response->assertHeader('Content-Type', 'application/pdf');
        $response->assertHeader('Content-Disposition');

        $this->assertStringStartsWith('%PDF', $response->getContent());
    }

    public function test_stock_report_pdf_lists_design_type_before_design(): void
    {
        $html = view('reports.stock-report-pdf', [
            'reports' => [
                [
                    'id' => 1,
                    'design_type_name' => 'Test Type',
                    'name' => 'Test Design',
                    'total_stock' => 10,
                    'sold_quantity' => 4,
                    'remaining_stock' => 6,
                ],
            ],
            'summary' => [
                'total_stock' => 10,
                'sold_quantity' => 4,
                'remaining_stock' => 6,
            ],
            'factoryName' => null,
            'search' => null,
            'generatedAt' => '2026-01-01 00:00',
        ])->render();

        $this->assertStringContainsString('Test Type', $html);
        $this->assertLessThan(
            strpos($html, '<th>Designs</th>'),
            strpos($html, '<th>Design Type</th>')
        );
    }

    public function test_stock_report_filters_by_factory_and_omits_removed_design_fields(): void
    {
        $factory = Factory::create(['name' => 'Report Factory']);
        $otherFactory = Factory::create(['name' => 'Other Factory']);
        $designType = Design::create(['name' => 'Report Type']);
        $designItem = DesignItem::create([
            'design_type_id' => $designType->id,
            'name' => 'Report Design',
        ]);

        $stockEntry = StockEntry::create([
            'factory_id' => $factory->id,
            'bill_number' => 'BILL-REPORT-1',
            'entry_date' => '2026-01-15',
        ]);

        $stockEntry->items()->create([
            'design_item_id' => $designItem->id,
            'cost_price' => 100,
            'total_quantity' => 20,
            'remaining_quantity' => 8,
        ]);

        $this->getJson("/api/reports/stock?factory_id={$factory->id}")
            ->assertOk()
            ->assertJsonPath('data.0.id', $designItem->id)
            ->assertJsonPath('data.0.design_type_name', 'Report Type')
            ->assertJsonPath('data.0.name', 'Report Design')
            ->assertJsonPath('data.0.total_stock', 20)
            ->assertJsonPath('data.0.sold_quantity', 12)
            ->assertJsonPath('data.0.remaining_stock', 8)
            ->assertJsonMissingPath('data.0.code')
            ->assertJsonMissingPath('data.0.factory');

        $this->getJson("/api/reports/stock?factory_id={$otherFactory->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson("/api/reports/stock/design/{$designItem->id}")
            ->assertOk()
            ->assertJsonPath('data.design.id', $designItem->id)
            ->assertJsonPath('data.design.name', 'Report Design')
            ->assertJsonPath('data.summary.total_stock', 20);
    }
}
