import { useMemo, useState } from 'react'

import {
    ErrorBanner,
    ExportButton,
    Panel,
    ReportTable,
    SummaryGrid,
} from './reportUi'
import {
    downloadReportPdf,
    formatMoney,
    formatQuantity,
    useReport,
} from './reportUtils'

export default function FactoriesReport() {
    const [search, setSearch] = useState('')
    const [exportingPdf, setExportingPdf] = useState(false)
    const [pdfError, setPdfError] = useState('')

    const params = useMemo(() => {
        const result = {}

        if (search.trim()) {
            result.search = search.trim()
        }

        return result
    }, [search])

    const { rows, summary, loading, error } = useReport(
        '/reports/factories',
        params
    )

    const exportPdf = async () => {
        try {
            setExportingPdf(true)
            setPdfError('')

            await downloadReportPdf(
                '/reports/factories/pdf',
                params,
                `factories-report-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
            )
        } catch (requestError) {
            console.error('Failed to export factories report:', requestError)

            setPdfError('Failed to export PDF. Please try again.')
        } finally {
            setExportingPdf(false)
        }
    }

    const columns = [
        {
            key: 'name',
            label: 'Factory',
            render: (row) => (
                <span className="font-medium text-gray-800">
                    {row.name}
                </span>
            ),
        },
        {
            key: 'phone',
            label: 'Phone',
            render: (row) => row.phone || '-',
        },
        {
            key: 'entries_count',
            label: 'Entries',
            align: 'right',
            render: (row) => formatQuantity(row.entries_count),
        },
        {
            key: 'total_qty',
            label: 'Total Qty',
            align: 'right',
            render: (row) => formatQuantity(row.total_qty),
        },
        {
            key: 'total_purchased',
            label: 'Total Purchased',
            align: 'right',
            render: (row) => formatMoney(row.total_purchased),
        },
        {
            key: 'total_paid',
            label: 'Total Paid',
            align: 'right',
            render: (row) => formatMoney(row.total_paid),
        },
        {
            key: 'total_due',
            label: 'Balance Due',
            align: 'right',
            render: (row) => (
                <span className="font-medium text-red-600">
                    {formatMoney(row.total_due)}
                </span>
            ),
        },
    ]

    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                        Factories Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Goods received from each factory, amount purchased, paid and remaining balance.
                    </p>
                </div>

                <ExportButton
                    onClick={exportPdf}
                    loading={exportingPdf}
                />
            </div>


            <SummaryGrid
                items={[
                    {
                        label: 'Total Factories',
                        value: formatQuantity(summary.total_factories),
                    },
                    {
                        label: 'Total Quantity',
                        value: formatQuantity(summary.total_qty),
                    },
                    {
                        label: 'Total Purchased',
                        value: formatMoney(summary.total_purchased),
                    },
                    {
                        label: 'Total Paid',
                        value: formatMoney(summary.total_paid),
                    },
                    {
                        label: 'Total Due',
                        value: formatMoney(summary.total_due),
                        valueClassName: 'text-red-600',
                    },
                ]}
            />


            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Search Factory
                </label>

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by factory name..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />

            </div>


            <ErrorBanner message={pdfError || error} />


            <Panel title="Factory Balances">

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={columns}
                        rows={rows}
                        emptyMessage="No factory data found."
                    />
                )}

            </Panel>

        </div>
    )
}
