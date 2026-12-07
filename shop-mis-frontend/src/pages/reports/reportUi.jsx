import { Download } from 'lucide-react'

const summaryGridClasses = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 xl:grid-cols-4',
    5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
}

export function SummaryCard({
    label,
    value,
    valueClassName = 'text-gray-800',
}) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
                {label}
            </p>

            <h2 className={`mt-2 text-2xl font-bold ${valueClassName}`}>
                {value}
            </h2>
        </div>
    )
}

export function SummaryGrid({ items, columns = 5 }) {
    const gridClass =
        summaryGridClasses[columns] || summaryGridClasses[5]

    return (
        <div className={`grid grid-cols-1 gap-4 ${gridClass}`}>
            {items.map((item) => (
                <SummaryCard
                    key={item.label}
                    {...item}
                />
            ))}
        </div>
    )
}

export function ExportButton({ onClick, loading = false }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
            <Download size={16} />

            {loading ? 'Preparing PDF...' : 'Export PDF'}
        </button>
    )
}

export function ErrorBanner({ message }) {
    if (!message) {
        return null
    }

    return (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {message}
        </div>
    )
}

export function Panel({ title, description, children }) {
    return (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

            {title && (
                <div className="border-b border-gray-100 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        {title}
                    </h2>

                    {description && (
                        <p className="mt-1 text-xs text-gray-500">
                            {description}
                        </p>
                    )}
                </div>
            )}

            {children}

        </div>
    )
}

export function ReportTable({
    columns,
    rows,
    emptyMessage = 'No data found.',
}) {
    if (!rows.length) {
        return (
            <div className="p-8 text-center text-gray-500">
                {emptyMessage}
            </div>
        )
    }

    const alignClass = (align) => {
        if (align === 'right') {
            return 'text-right'
        }

        if (align === 'center') {
            return 'text-center'
        }

        return 'text-left'
    }

    const headerClass = (align) => {
        if (align === 'right' || align === 'center') {
            return `px-5 py-3 font-semibold text-gray-600 ${alignClass(align)}`
        }

        return 'px-5 py-3 font-semibold text-gray-600'
    }

    const cellClass = (align) => {
        if (align === 'right') {
            return 'px-5 py-3 text-right text-gray-800'
        }

        if (align === 'center') {
            return 'px-5 py-3 text-center text-gray-800'
        }

        return 'px-5 py-3 text-gray-800'
    }

    return (
        <div className="overflow-x-auto">

            <table className="w-full text-sm">

                <thead className="bg-gray-50 text-left">
                    <tr>

                        <th className="px-5 py-3 font-semibold text-gray-600">
                            #
                        </th>

                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={headerClass(column.align)}
                            >
                                {column.label}
                            </th>
                        ))}

                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                    {rows.map((row, index) => (
                        <tr
                            key={row.id ?? index}
                            className="hover:bg-gray-50"
                        >

                            <td className="px-5 py-3 text-gray-500">
                                {index + 1}
                            </td>

                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className={cellClass(column.align)}
                                >
                                    {column.render
                                        ? column.render(row)
                                        : row[column.key]}
                                </td>
                            ))}

                        </tr>
                    ))}

                </tbody>

            </table>

        </div>
    )
}
