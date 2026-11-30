import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../services/api'

export default function StockReportDetail() {
    const { id } = useParams()

    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchReport()
    }, [id])

    const fetchReport = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get(
                `/reports/stock/design/${id}`
            )

            setReport(response.data?.data || null)
        } catch (error) {
            console.error(
                'Failed to load stock report:',
                error
            )

            setError(
                error.response?.data?.message ||
                'Failed to load stock report.'
            )
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">
                Loading report...
            </div>
        )
    }

    if (error) {
        return (
            <div className="space-y-4">

                <Link
                    to="/reports"
                    className="inline-flex rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                >
                    ← Back to Reports
                </Link>

                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>

            </div>
        )
    }

    if (!report) {
        return (
            <div className="space-y-4">

                <Link
                    to="/reports"
                    className="inline-flex rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                >
                    ← Back to Reports
                </Link>

                <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-500">
                    No report data found.
                </div>

            </div>
        )
    }

    const design = report.design
    const summary = report.summary || {}
    const colors = Array.isArray(report.colors)
        ? report.colors
        : []
    const batches = Array.isArray(report.batches)
        ? report.batches
        : []

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>
                    <Link
                        to="/reports"
                        className="text-sm text-blue-600 hover:text-blue-700"
                    >
                        ← Back to Reports
                    </Link>

                    <h1 className="mt-2 text-2xl font-bold text-gray-800">
                        {design?.name || 'Design Stock Report'}
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Code: {design?.code || '-'}
                        {' • '}
                        Factory: {design?.factory?.name || '-'}
                    </p>
                </div>

            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Stock
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {Number(
                            summary.total_stock || 0
                        ).toLocaleString()}
                    </h2>
                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Sold Quantity
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {Number(
                            summary.sold_quantity || 0
                        ).toLocaleString()}
                    </h2>
                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Remaining Stock
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {Number(
                            summary.remaining_stock || 0
                        ).toLocaleString()}
                    </h2>
                </div>

            </div>


            {/* Colors */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Stock by Color
                    </h2>
                </div>

                {colors.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500">
                        No color data found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-gray-50">
                                <tr>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-600">
                                        #
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-600">
                                        Color
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Total Quantity
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Sold
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Remaining
                                    </th>

                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {colors.map((color, index) => (
                                    <tr
                                        key={color.color_id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-3 text-gray-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-3 font-medium text-gray-800">
                                            {color.color_name}
                                        </td>

                                        <td className="px-5 py-3 text-right text-gray-700">
                                            {Number(
                                                color.total_quantity || 0
                                            ).toLocaleString()}
                                        </td>

                                        <td className="px-5 py-3 text-right text-gray-700">
                                            {Number(
                                                color.sold_quantity || 0
                                            ).toLocaleString()}
                                        </td>

                                        <td className="px-5 py-3 text-right font-medium text-gray-800">
                                            {Number(
                                                color.remaining_quantity || 0
                                            ).toLocaleString()}
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>


            {/* Batches */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Stock Batches
                    </h2>
                </div>

                {batches.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500">
                        No batch data found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-gray-50">
                                <tr>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-600">
                                        #
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-600">
                                        Bill Number
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-600">
                                        Date
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Total Quantity
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Remaining
                                    </th>

                                    <th className="px-5 py-3 text-right font-semibold text-gray-600">
                                        Sold
                                    </th>

                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {batches.map((batch, index) => {

                                    const total =
                                        Number(
                                            batch.total_quantity || 0
                                        )

                                    const remaining =
                                        Number(
                                            batch.remaining_quantity || 0
                                        )

                                    const sold =
                                        total - remaining

                                    return (
                                        <tr
                                            key={batch.id}
                                            className="hover:bg-gray-50"
                                        >

                                            <td className="px-5 py-3 text-gray-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-3 font-medium text-gray-800">
                                                {batch.stock_entry?.bill_number || '-'}
                                            </td>

                                            <td className="px-5 py-3 text-gray-600">
                                                {batch.stock_entry?.entry_date
                                                    ? new Date(
                                                        batch.stock_entry.entry_date
                                                    ).toLocaleDateString()
                                                    : '-'}
                                            </td>

                                            <td className="px-5 py-3 text-right text-gray-700">
                                                {total.toLocaleString()}
                                            </td>

                                            <td className="px-5 py-3 text-right font-medium text-gray-800">
                                                {remaining.toLocaleString()}
                                            </td>

                                            <td className="px-5 py-3 text-right text-gray-700">
                                                {sold.toLocaleString()}
                                            </td>

                                        </tr>
                                    )
                                })}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    )
}