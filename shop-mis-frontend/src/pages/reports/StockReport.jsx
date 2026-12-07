import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../../services/api'
import {
    ErrorBanner,
    ExportButton,
    Panel,
    ReportTable,
    SummaryGrid,
} from './reportUi'
import { formatQuantity } from './reportUtils'

export default function StockReport() {
    const [reports, setReports] = useState([])
    const [factories, setFactories] = useState([])

    const [factoryId, setFactoryId] = useState('')
    const [search, setSearch] = useState('')

    const [loading, setLoading] = useState(true)
    const [exportingPdf, setExportingPdf] = useState(false)
    const [error, setError] = useState('')

    const buildReportParams = useCallback(() => {
        const params = {}

        if (factoryId) {
            params.factory_id = factoryId
        }

        if (search.trim()) {
            params.search = search.trim()
        }

        return params
    }, [factoryId, search])

    const fetchFactories = useCallback(async () => {
        try {
            const response = await api.get('/factories')

            const data = response.data?.data

            setFactories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to load factories:', error)
        }
    }, [])

    const fetchStockReport = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/reports/stock', {
                params: buildReportParams(),
            })

            const data = response.data?.data

            setReports(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to load stock report:', error)

            setError(
                error.response?.data?.message ||
                'Failed to load stock report.'
            )

            setReports([])
        } finally {
            setLoading(false)
        }
    }, [buildReportParams])

    useEffect(() => {
        fetchFactories()
    }, [fetchFactories])

    useEffect(() => {
        fetchStockReport()
    }, [fetchStockReport])

    const exportPdf = async () => {
        try {
            setExportingPdf(true)
            setError('')

            const response = await api.get('/reports/stock/pdf', {
                params: buildReportParams(),
                responseType: 'blob',
            })

            const url = window.URL.createObjectURL(
                new Blob([response.data], {
                    type: 'application/pdf',
                })
            )

            const link = document.createElement('a')

            link.href = url
            link.download = `stock-report-${new Date()
                .toISOString()
                .slice(0, 10)}.pdf`

            document.body.appendChild(link)
            link.click()
            link.remove()

            window.URL.revokeObjectURL(url)
        } catch (error) {
            console.error('Failed to export stock report:', error)

            setError('Failed to export PDF. Please try again.')
        } finally {
            setExportingPdf(false)
        }
    }

    const totalStock = reports.reduce(
        (sum, item) => sum + Number(item.total_stock || 0),
        0
    )

    const totalSold = reports.reduce(
        (sum, item) => sum + Number(item.sold_quantity || 0),
        0
    )

    const totalRemaining = reports.reduce(
        (sum, item) => sum + Number(item.remaining_stock || 0),
        0
    )

    const columns = [
        {
            key: 'design_type_name',
            label: 'Design Type',
            render: (report) => (
                <span className="text-gray-700">
                    {report.design_type_name || '-'}
                </span>
            ),
        },
        {
            key: 'name',
            label: 'Designs',
            render: (report) => (
                <span className="font-medium text-gray-800">
                    {report.name}
                </span>
            ),
        },
        {
            key: 'total_stock',
            label: 'Total',
            align: 'right',
            render: (report) => formatQuantity(report.total_stock),
        },
        {
            key: 'sold_quantity',
            label: 'Sold',
            align: 'right',
            render: (report) => formatQuantity(report.sold_quantity),
        },
        {
            key: 'remaining_stock',
            label: 'Remaining',
            align: 'right',
            render: (report) => (
                <span className="font-medium text-gray-800">
                    {formatQuantity(report.remaining_stock)}
                </span>
            ),
        },
        {
            key: 'action',
            label: 'Action',
            align: 'center',
            render: (report) => (
                <Link
                    to={`/reports/stock/${report.id}`}
                    className="inline-flex rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100"
                >
                    View
                </Link>
            ),
        },
    ]

    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                        Stock Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Inventory totals, sold quantity and remaining stock per design.
                    </p>
                </div>

                <ExportButton
                    onClick={exportPdf}
                    loading={exportingPdf}
                />
            </div>


            <SummaryGrid
                columns={3}
                items={[
                    {
                        label: 'Total Stock',
                        value: formatQuantity(totalStock),
                    },
                    {
                        label: 'Sold Quantity',
                        value: formatQuantity(totalSold),
                    },
                    {
                        label: 'Remaining Stock',
                        value: formatQuantity(totalRemaining),
                    },
                ]}
            />


            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Factory
                        </label>

                        <select
                            value={factoryId}
                            onChange={(e) => setFactoryId(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="">
                                All Factories
                            </option>

                            {factories.map((factory) => (
                                <option
                                    key={factory.id}
                                    value={factory.id}
                                >
                                    {factory.name}
                                </option>
                            ))}
                        </select>
                    </div>


                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search Designs
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by design name..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                </div>

            </div>


            <ErrorBanner message={error} />


            <Panel title="Stock by Design">

                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : (
                    <ReportTable
                        columns={columns}
                        rows={reports}
                        emptyMessage="No stock data found."
                    />
                )}

            </Panel>

        </div>
    )
}
