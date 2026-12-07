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

export default function ExpensesReport() {
    const [categories, setCategories] = useState([])

    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [search, setSearch] = useState('')

    const [exportingPdf, setExportingPdf] = useState(false)
    const [pdfError, setPdfError] = useState('')

    useEffect(() => {
        api.get('/expense-categories')
            .then((response) => {
                const data = response.data?.data

                setCategories(Array.isArray(data) ? data : [])
            })
            .catch(() => {
                setCategories([])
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

        if (categoryId) {
            result.expense_category_id = categoryId
        }

        if (search.trim()) {
            result.search = search.trim()
        }

        return result
    }, [from, to, categoryId, search])

    const { rows, summary, extra, loading, error } = useReport(
        '/reports/expenses',
        params
    )

    const byCategory = Array.isArray(extra.by_category)
        ? extra.by_category
        : []

    const exportPdf = async () => {
        try {
            setExportingPdf(true)
            setPdfError('')

            await downloadReportPdf(
                '/reports/expenses/pdf',
                params,
                `expenses-report-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
            )
        } catch (requestError) {
            console.error('Failed to export expenses report:', requestError)

            setPdfError('Failed to export PDF. Please try again.')
        } finally {
            setExportingPdf(false)
        }
    }

    const columns = [
        {
            key: 'expense_date',
            label: 'Date',
            render: (row) => formatDate(row.expense_date),
        },
        {
            key: 'category_name',
            label: 'Category',
            render: (row) => (
                <span className="font-medium text-gray-800">
                    {row.category_name}
                </span>
            ),
        },
        {
            key: 'description',
            label: 'Description',
            render: (row) => row.description || '-',
        },
        {
            key: 'amount',
            label: 'Amount',
            align: 'right',
            render: (row) => formatMoney(row.amount),
        },
    ]

    const categoryColumns = [
        {
            key: 'category_name',
            label: 'Category',
            render: (row) => (
                <span className="font-medium text-gray-800">
                    {row.category_name}
                </span>
            ),
        },
        {
            key: 'count',
            label: 'Expenses',
            align: 'right',
            render: (row) => formatQuantity(row.count),
        },
        {
            key: 'total_amount',
            label: 'Total Amount',
            align: 'right',
            render: (row) => formatMoney(row.total_amount),
        },
    ]

    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                        Expenses Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Expense history and totals grouped by category.
                    </p>
                </div>

                <ExportButton
                    onClick={exportPdf}
                    loading={exportingPdf}
                />
            </div>


            <SummaryGrid
                columns={2}
                items={[
                    {
                        label: 'Total Expenses',
                        value: formatQuantity(summary.total_expenses),
                    },
                    {
                        label: 'Total Amount',
                        value: formatMoney(summary.total_amount),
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
                            Category
                        </label>

                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="">
                                All Categories
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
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
                            placeholder="Description or category..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                </div>

            </div>


            <ErrorBanner message={pdfError || error} />


            <Panel title="Expense History">

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={columns}
                        rows={rows}
                        emptyMessage="No expenses found for the selected filters."
                    />
                )}

            </Panel>


            <Panel
                title="Expenses by Category"
                description="Total spent per category for the selected filters."
            >

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={categoryColumns}
                        rows={byCategory}
                        emptyMessage="No category totals found."
                    />
                )}

            </Panel>

        </div>
    )
}
