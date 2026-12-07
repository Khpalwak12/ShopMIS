import { useEffect, useMemo, useState } from 'react'

import api from '../../services/api'
import {
    ErrorBanner,
    ExportButton,
    Panel,
    ReportTable,
    SummaryGrid,
} from './reportUi'
import {
    downloadReportPdf,
    formatDate,
    formatMoney,
    formatQuantity,
    useReport,
} from './reportUtils'

export default function SalesReport() {
    const [customers, setCustomers] = useState([])

    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [customerId, setCustomerId] = useState('')
    const [search, setSearch] = useState('')

    const [exportingPdf, setExportingPdf] = useState(false)
    const [pdfError, setPdfError] = useState('')

    useEffect(() => {
        api.get('/customers')
            .then((response) => {
                const data = response.data?.data

                setCustomers(Array.isArray(data) ? data : [])
            })
            .catch(() => {
                setCustomers([])
            })
    }, [])

    const params = useMemo(() => {
        const result = {}

        if (from) {
            result.from = from
        }

        if (to) {
            result.to = to
        }

        if (customerId) {
            result.customer_id = customerId
        }

        if (search.trim()) {
            result.search = search.trim()
        }

        return result
    }, [from, to, customerId, search])

    const { rows, summary, loading, error } = useReport(
        '/reports/sales',
        params
    )

    const exportPdf = async () => {
        try {
            setExportingPdf(true)
            setPdfError('')

            await downloadReportPdf(
                '/reports/sales/pdf',
                params,
                `sales-report-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
            )
        } catch (requestError) {
            console.error('Failed to export sales report:', requestError)

            setPdfError('Failed to export PDF. Please try again.')
        } finally {
            setExportingPdf(false)
        }
    }

    const columns = [
        {
            key: 'invoice_number',
            label: 'Invoice',
            render: (row) => (
                <span className="font-medium text-gray-800">
                    {row.invoice_number}
                </span>
            ),
        },
        {
            key: 'sale_date',
            label: 'Date',
            render: (row) => formatDate(row.sale_date),
        },
        {
            key: 'customer_name',
            label: 'Customer',
        },
        {
            key: 'total_qty',
            label: 'Qty',
            align: 'right',
            render: (row) => formatQuantity(row.total_qty),
        },
        {
            key: 'total_amount',
            label: 'Total',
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
            key: 'due_amount',
            label: 'Due',
            align: 'right',
            render: (row) => (
                <span className="font-medium text-red-600">
                    {formatMoney(row.due_amount)}
                </span>
            ),
        },
    ]

    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                        Sales Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Every invoice with quantity sold, total amount, paid amount and remaining due.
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
                        label: 'Total Invoices',
                        value: formatQuantity(summary.total_sales),
                    },
                    {
                        label: 'Total Quantity',
                        value: formatQuantity(summary.total_qty),
                    },
                    {
                        label: 'Total Amount',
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            From Date
                        </label>

                        <input
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            To Date
                        </label>

                        <input
                            type="date"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Customer
                        </label>

                        <select
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="">
                                All Customers
                            </option>

                            {customers.map((customer) => (
                                <option
                                    key={customer.id}
                                    value={customer.id}
                                >
                                    {customer.name}
                                </option>
                            ))}
                        </select>
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Invoice or customer..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                </div>

            </div>


            <ErrorBanner message={pdfError || error} />


            <Panel title="Sales Invoices">

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={columns}
                        rows={rows}
                        emptyMessage="No sales found for the selected filters."
                    />
                )}

            </Panel>

        </div>
    )
}
