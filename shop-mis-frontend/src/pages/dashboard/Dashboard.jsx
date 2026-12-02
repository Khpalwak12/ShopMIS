import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function Dashboard() {
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        fetchDashboard()
    }, [])

    const fetchDashboard = async () => {
        try {
            setLoading(true)
            setError(null)

            const response = await api.get('/dashboard')

            console.log('Dashboard API Response:', response.data)

            // Backend response:
            // { success: true, data: {...} }
            setDashboard(response.data?.data ?? null)

        } catch (error) {
            console.error('Dashboard Error:', error)

            setError(
                error.response?.data?.message ||
                'Unable to load dashboard data.'
            )
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-slate-500">
                    Loading dashboard...
                </p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="font-medium text-red-600">
                        {error}
                    </p>
                </div>
            </div>
        )
    }

    if (!dashboard) {
        return (
            <div className="p-6">
                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                    <p className="text-yellow-700">
                        No dashboard data available.
                    </p>
                </div>
            </div>
        )
    }

    const summary = dashboard.summary ?? {}

    const recentSales = Array.isArray(dashboard.recent_sales)
        ? dashboard.recent_sales
        : []

    const recentPayments = Array.isArray(dashboard.recent_payments)
        ? dashboard.recent_payments
        : []

    const recentExpenses = Array.isArray(dashboard.recent_expenses)
        ? dashboard.recent_expenses
        : []

    const lowStock = Array.isArray(dashboard.low_stock)
        ? dashboard.low_stock
        : []

    const formatNumber = (value) => {
        return Number(value || 0).toLocaleString()
    }

    const formatDate = (date) => {
        if (!date) return '-'

        return new Date(date).toLocaleDateString()
    }

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-slate-800">
                    Dashboard
                </h2>

                <p className="mt-1 text-slate-500">
                    Shop overview
                </p>

                {dashboard.period && (
                    <p className="mt-2 text-xs text-slate-400">
                        {formatDate(dashboard.period.from)}
                        {' — '}
                        {formatDate(dashboard.period.to)}
                    </p>
                )}
            </div>


            {/* Main Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {/* Total Sales */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Sales
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_sales)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        Sales amount
                    </p>
                </div>


                {/* Total Paid */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Paid
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_paid)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        Received from sales
                    </p>
                </div>


                {/* Customer Due */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Customer Due
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_due)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        Outstanding amount
                    </p>
                </div>


                {/* Expenses */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Expenses
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_expenses)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        Total expenses
                    </p>
                </div>

            </div>


            {/* Profit & Business Summary */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {/* Gross Profit */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Gross Profit
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.gross_profit)}
                    </h3>
                </div>


                {/* Net Profit */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Net Profit
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.net_profit)}
                    </h3>
                </div>


                {/* Current Stock */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Current Stock
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_stock)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        Remaining quantity
                    </p>
                </div>


                {/* Customers */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Customers
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {formatNumber(summary.total_customers)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        {formatNumber(summary.customers_with_due)} with due
                    </p>
                </div>


                {/* Factory Due */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Factory Due
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-red-600">
                        {formatNumber(summary.total_factory_due)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                        {formatNumber(summary.total_factory_paid)} paid of{' '}
                        {formatNumber(summary.total_factory_purchased)}
                    </p>
                </div>

            </div>


            {/* Recent Sales + Recent Payments */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                {/* Recent Sales */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 px-5 py-4">
                        <h3 className="font-semibold text-slate-800">
                            Recent Sales
                        </h3>
                    </div>

                    {recentSales.length === 0 ? (
                        <div className="p-6 text-center text-sm text-slate-500">
                            No recent sales.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table className="w-full text-sm">

                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-5 py-3 text-left font-medium text-slate-500">
                                            Invoice
                                        </th>

                                        <th className="px-5 py-3 text-left font-medium text-slate-500">
                                            Customer
                                        </th>

                                        <th className="px-5 py-3 text-right font-medium text-slate-500">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {recentSales.map((sale) => (
                                        <tr key={sale.id}>

                                            <td className="px-5 py-3 font-medium text-slate-700">
                                                {sale.invoice_number || `#${sale.id}`}
                                            </td>

                                            <td className="px-5 py-3 text-slate-600">
                                                {sale.customer?.name || 'General Customer'}
                                            </td>

                                            <td className="px-5 py-3 text-right font-medium text-slate-700">
                                                {formatNumber(sale.total_amount)}
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>


                {/* Recent Payments */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 px-5 py-4">
                        <h3 className="font-semibold text-slate-800">
                            Recent Payments
                        </h3>
                    </div>

                    {recentPayments.length === 0 ? (
                        <div className="p-6 text-center text-sm text-slate-500">
                            No recent payments.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table className="w-full text-sm">

                                <thead className="bg-slate-50">
                                    <tr>

                                        <th className="px-5 py-3 text-left font-medium text-slate-500">
                                            Customer
                                        </th>

                                        <th className="px-5 py-3 text-left font-medium text-slate-500">
                                            Date
                                        </th>

                                        <th className="px-5 py-3 text-right font-medium text-slate-500">
                                            Amount
                                        </th>

                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {recentPayments.map((payment) => (
                                        <tr key={payment.id}>

                                            <td className="px-5 py-3 font-medium text-slate-700">
                                                {payment.customer?.name || '-'}
                                            </td>

                                            <td className="px-5 py-3 text-slate-600">
                                                {formatDate(payment.payment_date)}
                                            </td>

                                            <td className="px-5 py-3 text-right font-medium text-slate-700">
                                                {formatNumber(payment.amount)}
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

            </div>


            {/* Recent Expenses */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="font-semibold text-slate-800">
                        Recent Expenses
                    </h3>
                </div>

                {recentExpenses.length === 0 ? (
                    <div className="p-6 text-center text-sm text-slate-500">
                        No recent expenses.
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-slate-50">
                                <tr>

                                    <th className="px-5 py-3 text-left font-medium text-slate-500">
                                        Category
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium text-slate-500">
                                        Date
                                    </th>

                                    <th className="px-5 py-3 text-left font-medium text-slate-500">
                                        Description
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium text-slate-500">
                                        Amount
                                    </th>

                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {recentExpenses.map((expense) => (
                                    <tr key={expense.id}>

                                        <td className="px-5 py-3 font-medium text-slate-700">
                                            {expense.category?.name || '-'}
                                        </td>

                                        <td className="px-5 py-3 text-slate-600">
                                            {formatDate(expense.expense_date)}
                                        </td>

                                        <td className="px-5 py-3 text-slate-600">
                                            {expense.description || '-'}
                                        </td>

                                        <td className="px-5 py-3 text-right font-medium text-slate-700">
                                            {formatNumber(expense.amount)}
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>


            {/* Low Stock */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-4">

                    <div className="flex items-center justify-between">

                        <div>
                            <h3 className="font-semibold text-slate-800">
                                Low Stock
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                                Designs with 10 or fewer pieces remaining
                            </p>
                        </div>

                    </div>

                </div>

                {lowStock.length === 0 ? (
                    <div className="p-6 text-center text-sm text-slate-500">
                        No low stock items.
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-slate-50">
                                <tr>

                                    <th className="px-5 py-3 text-left font-medium text-slate-500">
                                        Designs
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium text-slate-500">
                                        Remaining
                                    </th>

                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {lowStock.map((item) => (
                                    <tr key={item.id}>

                                        <td className="px-5 py-3 font-medium text-slate-700">
                                            {item.name}
                                        </td>

                                        <td className="px-5 py-3 text-right font-medium text-slate-700">
                                            {formatNumber(
                                                item.remaining_quantity
                                            )}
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
