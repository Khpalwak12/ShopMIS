<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>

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

        h2 {
            margin: 22px 0 8px;
            font-size: 13px;
            color: #374151;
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
    <h1>{{ $title }}</h1>

    <div class="meta">
        Generated: {{ $generatedAt }}

        @foreach ($meta as $line)
            &nbsp;|&nbsp; {{ $line }}
        @endforeach
    </div>

    <table class="summary">
        <tr>
            @foreach ($summary as $item)
                <td>
                    <div class="label">{{ $item['label'] }}</div>
                    <div class="value">{{ $item['value'] }}</div>
                </td>
            @endforeach
        </tr>
    </table>

    @include('reports.partials.generic-report-table', [
        'columns' => $columns,
        'rows' => $rows,
    ])

    @if ($secondary)
        <h2>{{ $secondary['title'] }}</h2>

        @include('reports.partials.generic-report-table', [
            'columns' => $secondary['columns'],
            'rows' => $secondary['rows'],
        ])
    @endif

    <div class="footer">Shop MIS</div>
</body>

</html>
