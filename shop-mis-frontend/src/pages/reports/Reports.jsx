import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function Reports() {
    const [reports, setReports] = useState([])
    const [factories, setFactories] = useState([])

    const [factoryId, setFactoryId] = useState('')
    const [search, setSearch] = useState('')

    const [loading, setLoading] = useState(true)
    const [exportingPdf, setExportingPdf] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchFactories()
    }, [])

    useEffect(() => {
        fetchStockReport()
    }, [factoryId, search])

    const fetchFactories = async () => {
        try {
            const response = await api.get('/factories')

            const data = response.data?.data

            setFactories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to load factories:', error)
        }
    }

    const buildReportParams = () => {
        const params = {}

        if (factoryId) {
            params.factory_id = factoryId
        }

        if (search.trim()) {
            params.search = search.trim()
        }

        return params
    }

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

    const fetchStockReport = async () => {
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

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Reports
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        View stock and inventory reports.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={exportPdf}
                    disabled={exportingPdf || loading}
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {exportingPdf
                        ? 'Preparing PDF...'
                        : 'Export PDF'}
                </button>
            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">
                        Total Stock
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {totalStock.toLocaleString()}
                    </h2>
                </div>


                <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">
                        Sold Quantity
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {totalSold.toLocaleString()}
                    </h2>
                </div>


                <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">
                        Remaining Stock
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {totalRemaining.toLocaleString()}
                    </h2>
                </div>

            </div>


            {/* Filters */}
            <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    {/* Factory */}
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


                    {/* Search */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search Design
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by design name or code..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                </div>

            </div>


            {/* Error */}
            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}


            {/* Report Table */}
            <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">

                <div className="border-b border-gray-100 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Stock Report
                    </h2>
                </div>


                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        Loading report...
                    </div>
                ) : reports.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No stock data found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-gray-50 text-left">
                                <tr>

                                    <th className="px-5 py-3 font-semibold text-gray-600">
                                        #
                                    </th>

                                    <th className="px-5 py-3 font-semibold text-gray-600">
                                        Design
                                    </th>

                                    <th className="px-5 py-3 font-semibold text-gray-600">
                                        Code
                                    </th>

                                    <th className="px-5 py-3 font-semibold text-gray-600">
                                        Factory
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Total
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Sold
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Remaining
                                    </th>

                                    <th className="px-5 py-3 text-center font-semibold text-gray-600">
                                        Action
                                    </th>

                                </tr>
                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {reports.map((report, index) => (

                                    <tr
                                        key={report.id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-3 text-gray-500">
                                            {index + 1}
                                        </td>


                                        <td className="px-5 py-3 font-medium text-gray-800">
                                            {report.name}
                                        </td>


                                        <td className="px-5 py-3 text-gray-600">
                                            {report.code || '-'}
                                        </td>


                                        <td className="px-5 py-3 text-gray-600">
                                            {report.factory?.name || '-'}
                                        </td>


                                        <td className="px-5 py-3 text-right text-gray-800">
                                            {Number(
                                                report.total_stock || 0
                                            ).toLocaleString()}
                                        </td>


                                        <td className="px-5 py-3 text-right text-gray-800">
                                            {Number(
                                                report.sold_quantity || 0
                                            ).toLocaleString()}
                                        </td>


                                        <td className="px-5 py-3 text-right font-medium text-gray-800">
                                            {Number(
                                                report.remaining_stock || 0
                                            ).toLocaleString()}
                                        </td>


                                        <td className="px-5 py-3 text-center">

                                            <Link
                                                to={`/reports/stock/${report.id}`}
                                                className="inline-flex rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100"
                                            >
                                                View
                                            </Link>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    )
}
