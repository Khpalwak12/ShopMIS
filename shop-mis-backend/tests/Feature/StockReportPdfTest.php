<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\Factory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockReportPdfTest extends TestCase
{
    use RefreshDatabase;

    public function test_stock_report_can_be_exported_as_pdf(): void
    {
        $factory = Factory::create(['name' => 'Test Factory']);

        Design::create([
            'factory_id' => $factory->id,
            'name' => 'Test Design',
            'code' => 'TD-001',
        ]);

        $response = $this->get('/api/reports/stock/pdf');

        $response->assertOk();
        $response->assertHeader('Content-Type', 'application/pdf');
        $response->assertHeader('Content-Disposition');

        $this->assertStringStartsWith('%PDF', $response->getContent());
    }
}
