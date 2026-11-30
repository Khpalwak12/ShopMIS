<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>Stock Report</title>

    <style>
        @page {
            margin: 12mm;
        }

        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10px;
            color: #1f2937;
        }

        h1 {
            margin: 0 0 4px;
            font-size: 18px;
        }

        .meta {
            margin-bottom: 16px;
            color: #6b7280;
            font-size: 9px;
        }

        table.summary {
            width: 100%;
            margin-bottom: 18px;
            border-collapse: separate;
            border-spacing: 6px 0;
        }

        table.summary td {
            width: 33.33%;
            padding: 8px 10px;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
        }

        .summary .label {
            color: #6b7280;
            font-size: 9px;
        }

        .summary .value {
            margin-top: 4px;
            color: #111827;
            font-size: 14px;
            font-weight: bold;
        }

        table.data {
            width: 100%;
            border-collapse: collapse;
        }

        table.data th {
            padding: 7px 8px;
            border: 1px solid #d1d5db;
            background: #f3f4f6;
            color: #374151;
            font-size: 9px;
            text-align: left;
        }

        table.data td {
            padding: 6px 8px;
            border: 1px solid #e5e7eb;
        }

        .right {
            text-align: right;
        }

        .center {
            text-align: center;
        }

        .empty {
            padding: 20px;
            color: #6b7280;
            text-align: center;
        }

        .footer {
            margin-top: 14px;
            color: #9ca3af;
            font-size: 8px;
            text-align: right;
        }
    </style>
</head>

<body>
    <h1>Stock Report</h1>

    <div class="meta">
        Generated: {{ $generatedAt }}

        @if ($factoryName)
            &nbsp;|&nbsp; Factory: {{ $factoryName }}
        @endif

        @if ($search)
            &nbsp;|&nbsp; Search: {{ $search }}
        @endif
    </div>

    <table class="summary">
        <tr>
            <td>
                <div class="label">Total Stock</div>
                <div class="value">{{ number_format($summary['total_stock']) }}</div>
            </td>

            <td>
                <div class="label">Sold Quantity</div>
                <div class="value">{{ number_format($summary['sold_quantity']) }}</div>
            </td>

            <td>
                <div class="label">Remaining Stock</div>
                <div class="value">{{ number_format($summary['remaining_stock']) }}</div>
            </td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th style="width: 5%;">#</th>
                <th>Design</th>
                <th style="width: 14%;">Code</th>
                <th style="width: 18%;">Factory</th>
                <th class="right" style="width: 12%;">Total</th>
                <th class="right" style="width: 12%;">Sold</th>
                <th class="right" style="width: 12%;">Remaining</th>
            </tr>
        </thead>

        <tbody>
            @forelse ($reports as $report)
                <tr>
                    <td class="center">{{ $loop->iteration }}</td>
                    <td>{{ $report['name'] }}</td>
                    <td>{{ $report['code'] ?: '-' }}</td>
                    <td>{{ $report['factory']?->name ?: '-' }}</td>
                    <td class="right">{{ number_format($report['total_stock']) }}</td>
                    <td class="right">{{ number_format($report['sold_quantity']) }}</td>
                    <td class="right">{{ number_format($report['remaining_stock']) }}</td>
                </tr>
            @empty
                <tr>
                    <td class="empty" colspan="7">No stock data found.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">Shop MIS</div>
</body>

</html>
