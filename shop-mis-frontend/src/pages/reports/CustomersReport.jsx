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

export default function CustomersReport() {
    const [search, setSearch] = useState('')
    const [onlyDue, setOnlyDue] = useState('')
    const [exportingPdf, setExportingPdf] = useState(false)
    const [pdfError, setPdfError] = useState('')

    const params = useMemo(() => {
        const result = {}

        if (search.trim()) {
            result.search = search.trim()
        }

        if (onlyDue === '1') {
            result.only_due = 1
        }

        return result
    }, [search, onlyDue])

    const { rows, summary, loading, error } = useReport(
        '/reports/customers',
        params
    )

    const exportPdf = async () => {
        try {
            setExportingPdf(true)
            setPdfError('')

            await downloadReportPdf(
                '/reports/customers/pdf',
                params,
                `customers-report-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
            )
        } catch (requestError) {
            console.error('Failed to export customers report:', requestError)

            setPdfError('Failed to export PDF. Please try again.')
        } finally {
            setExportingPdf(false)
        }
    }

    const columns = [
        {
            key: 'name',
            label: 'Customer',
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
            key: 'sales_count',
            label: 'Invoices',
            align: 'right',
            render: (row) => formatQuantity(row.sales_count),
        },
        {
            key: 'total_qty',
            label: 'Total Qty',
            align: 'right',
            render: (row) => formatQuantity(row.total_qty),
        },
        {
            key: 'total_amount',
            label: 'Total Sales',
            align: 'right',
            render: (row) => formatMoney(row.total_amount),
        },
        {
            key: 'paid_amount',
            label: 'Paid',
            align: 'right',
            render: (row) => formatMoney(row.paid_amount),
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
                        Customers Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        How much each customer purchased, how much they paid and what remains due.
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
                        label: 'Total Customers',
                        value: formatQuantity(summary.total_customers),
                    },
                    {
                        label: 'Total Quantity',
                        value: formatQuantity(summary.total_qty),
                    },
                    {
                        label: 'Total Sales',
                        value: formatMoney(summary.total_amount),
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Show
                        </label>

                        <select
                            value={onlyDue}
                            onChange={(e) => setOnlyDue(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="">
                                All Customers
                            </option>

                            <option value="1">
                                Only Debtors (Balance Due)
                            </option>
                        </select>
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search Customer
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name or phone..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                </div>

            </div>


            <ErrorBanner message={pdfError || error} />


            <Panel title="Customer Balances">

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={columns}
                        rows={rows}
                        emptyMessage={
                            onlyDue === '1'
                                ? 'No customers with an outstanding balance found.'
                                : 'No customer data found.'
                        }
                    />
                )}

            </Panel>

        </div>
    )
}
