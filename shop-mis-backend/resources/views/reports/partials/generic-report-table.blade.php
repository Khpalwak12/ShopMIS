@php
    $formatValue = function ($value, string $type): string {
        if ($value === null || $value === '') {
            return '-';
        }

        return match ($type) {
            'money' => number_format((float) $value, 2),
            'int' => number_format((int) $value),
            default => (string) $value,
        };
    };
@endphp

<table class="data">
    <thead>
        <tr>
            <th class="center" style="width: 4%;">#</th>

            @foreach ($columns as $column)
                <th class="{{ ($column['align'] ?? 'left') === 'right' ? 'right' : '' }}">
                    {{ $column['label'] }}
                </th>
            @endforeach
        </tr>
    </thead>

    <tbody>
        @forelse ($rows as $row)
            <tr>
                <td class="center">{{ $loop->iteration }}</td>

                @foreach ($columns as $column)
                    <td class="{{ ($column['align'] ?? 'left') === 'right' ? 'right' : '' }}">
                        {{ $formatValue($row[$column['key']] ?? null, $column['type'] ?? 'text') }}
                    </td>
                @endforeach
            </tr>
        @empty
            <tr>
                <td class="empty" colspan="{{ count($columns) + 1 }}">No data found.</td>
            </tr>
        @endforelse
    </tbody>
</table>
