import { useEffect, useState } from 'react'
import {
    AlertTriangle,
    Banknote,
    CalendarDays,
    CircleDollarSign,
    Factory,
    Package,
    PiggyBank,
    Receipt,
    Sparkles,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'
import api from '../../services/api'

const tones = {
    indigo: {
        tile: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
        bar: 'from-indigo-500 to-violet-500',
    },
    emerald: {
        tile: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
        bar: 'from-emerald-500 to-teal-500',
    },
    amber: {
        tile: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
        bar: 'from-amber-500 to-orange-500',
    },
    rose: {
        tile: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
        bar: 'from-rose-500 to-pink-500',
    },
    sky: {
        tile: 'bg-sky-50 text-sky-600 ring-1 ring-sky-100',
        bar: 'from-sky-500 to-cyan-500',
    },
    violet: {
        tile: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
        bar: 'from-violet-500 to-purple-500',
    },
}

const formatNumber = (value) =>
    Number(value || 0).toLocaleString(undefined, {
        maximumFractionDigits: 2,
    })

const formatDate = (date) => {
    if (!date) {
        return '-'
    }

    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) {
        return '-'
    }

    return parsed.toLocaleDateString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function StatCard({ label, value, hint, icon: Icon, tone = 'indigo' }) {
    const style = tones[tone] || tones.indigo
    const negative = Number(value) < 0

    return (
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">

            <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${style.bar}`} />

            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.tile}`}>
                <Icon size={20} />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
                {label}
            </p>

            <h3 className={`mt-1 text-2xl font-bold tracking-tight ${negative ? 'text-rose-600' : 'text-slate-900'}`}>
                {formatNumber(value)}
            </h3>

            {hint && (
                <p className="mt-1 text-xs text-slate-400">
                    {hint}
                </p>
            )}

        </div>
    )
}

function SectionHeading({ title, description }) {
    return (
        <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                {title}
            </h2>

            {description && (
                <p className="mt-1 text-sm text-slate-400">
                    {description}
                </p>
            )}
        </div>
    )
}

function Panel({ title, description, icon: Icon, tone = 'indigo', badge, children }) {
    const style = tones[tone] || tones.indigo

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">

            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">

                <div className="flex items-center gap-3">

                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${style.tile}`}>
                        <Icon size={17} />
                    </div>

                    <div>
                        <h3 className="font-semibold text-slate-800">
                            {title}
                        </h3>

                        {description && (
                            <p className="mt-0.5 text-xs text-slate-400">
                                {description}
                            </p>
                        )}
                    </div>

                </div>

                {badge}

            </div>

            {children}

        </section>
    )
}

function EmptyState({ message }) {
    return (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Package size={18} />
            </div>

            <p className="text-sm text-slate-500">
                {message}
            </p>

        </div>
    )
}

function DataTable({ columns, rows, emptyMessage }) {
    if (!rows.length) {
        return <EmptyState message={emptyMessage} />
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

    return (
        <div className="overflow-x-auto">

            <table className="w-full text-sm">

                <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={`px-5 py-3 font-semibold ${alignClass(column.align)}`}
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {rows.map((row, index) => (
                        <tr
                            key={row.id ?? index}
                            className="transition hover:bg-slate-50/70"
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className={`px-5 py-3.5 ${alignClass(column.align)}`}
                                >
                                    {column.render(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    )
}

export default function Dashboard() {
    const { user } = useAuth()

    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let active = true

        api.get('/dashboard')
            .then((response) => {
                if (!active) {
                    return
                }

                // Backend response:
                // { success: true, data: {...} }
                setDashboard(response.data?.data ?? null)
            })
            .catch((error) => {
                if (!active) {
                    return
                }

                console.error('Dashboard Error:', error)

                setError(
                    error.response?.data?.message ||
                    'Unable to load dashboard data.'
                )
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })

        return () => {
            active = false
        }
    }, [])

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">

                <div className="flex flex-col items-center gap-3">

                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />

                    <p className="text-sm text-slate-500">
                        Loading dashboard...
                    </p>

                </div>

            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <AlertTriangle size={20} />
                </div>

                <div>
                    <p className="font-semibold text-red-700">
                        Dashboard unavailable
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                        {error}
                    </p>
                </div>

            </div>
        )
    }

    if (!dashboard) {
        return (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <AlertTriangle size={20} />
                </div>

                <div>
                    <p className="font-semibold text-amber-700">
                        No dashboard data
                    </p>

                    <p className="mt-1 text-sm text-amber-600">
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

    const firstName = (user?.name || '').split(' ').filter(Boolean)[0] || 'there'

    const financialCards = [
        {
            label: 'Total Sales',
            value: summary.total_sales,
            hint: 'Sales amount',
            icon: Banknote,
            tone: 'indigo',
        },
        {
            label: 'Total Paid',
            value: summary.total_paid,
            hint: 'Received from sales',
            icon: Wallet,
            tone: 'emerald',
        },
        {
            label: 'Customer Due',
            value: summary.total_due,
            hint: 'Outstanding amount',
            icon: CircleDollarSign,
            tone: 'amber',
        },
        {
            label: 'Expenses',
            value: summary.total_expenses,
            hint: 'Total expenses',
            icon: Receipt,
            tone: 'rose',
        },
    ]

    const businessCards = [
        {
            label: 'Gross Profit',
            value: summary.gross_profit,
            hint: 'Before expenses',
            icon: TrendingUp,
            tone: 'emerald',
        },
        {
            label: 'Net Profit',
            value: summary.net_profit,
            hint: 'After expenses',
            icon: PiggyBank,
            tone: 'indigo',
        },
        {
            label: 'Current Stock',
            value: summary.total_stock,
            hint: 'Remaining quantity',
            icon: Package,
            tone: 'sky',
        },
        {
            label: 'Customers',
            value: summary.total_customers,
            hint: `${formatNumber(summary.customers_with_due)} with due`,
            icon: Users,
            tone: 'violet',
        },
        {
            label: 'Factory Due',
            value: summary.total_factory_due,
            hint: `${formatNumber(summary.total_factory_paid)} paid of ${formatNumber(summary.total_factory_purchased)}`,
            icon: Factory,
            tone: 'rose',
        },
    ]

    const salesColumns = [
        {
            key: 'invoice',
            label: 'Invoice',
            render: (sale) => (
                <span className="font-medium text-slate-800">
                    {sale.invoice_number || `#${sale.id}`}
                </span>
            ),
        },
        {
            key: 'customer',
            label: 'Customer',
            render: (sale) => (
                <span className="text-slate-600">
                    {sale.customer?.name || 'General Customer'}
                </span>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
            align: 'right',
            render: (sale) => (
                <span className="font-semibold text-slate-800">
                    {formatNumber(sale.total_amount)}
                </span>
            ),
        },
    ]

    const paymentColumns = [
        {
            key: 'customer',
            label: 'Customer',
            render: (payment) => (
                <span className="font-medium text-slate-800">
                    {payment.customer?.name || '-'}
                </span>
            ),
        },
        {
            key: 'date',
            label: 'Date',
            render: (payment) => (
                <span className="text-slate-500">
                    {formatDate(payment.payment_date)}
                </span>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
            align: 'right',
            render: (payment) => (
                <span className="font-semibold text-emerald-600">
                    {formatNumber(payment.amount)}
                </span>
            ),
        },
    ]

    const expenseColumns = [
        {
            key: 'category',
            label: 'Category',
            render: (expense) => (
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {expense.category?.name || '-'}
                </span>
            ),
        },
        {
            key: 'date',
            label: 'Date',
            render: (expense) => (
                <span className="text-slate-500">
                    {formatDate(expense.expense_date)}
                </span>
            ),
        },
        {
            key: 'description',
            label: 'Description',
            render: (expense) => (
                <span className="block max-w-[220px] truncate text-slate-600">
                    {expense.description || '-'}
                </span>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
            align: 'right',
            render: (expense) => (
                <span className="font-semibold text-rose-600">
                    {formatNumber(expense.amount)}
                </span>
            ),
        },
    ]

    const lowStockColumns = [
        {
            key: 'design',
            label: 'Design',
            render: (item) => (
                <span className="font-medium text-slate-800">
                    {item.name}
                </span>
            ),
        },
        {
            key: 'remaining',
            label: 'Remaining',
            align: 'right',
            render: (item) => {
                const remaining = Number(item.remaining_quantity || 0)

                return (
                    <span
                        className={`
                            inline-flex min-w-[42px] justify-center rounded-full px-2.5 py-1 text-xs font-semibold
                            ${remaining <= 5
                                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-100'
                                : 'bg-amber-50 text-amber-600 ring-1 ring-amber-100'
                            }
                        `}
                    >
                        {formatNumber(remaining)}
                    </span>
                )
            },
        },
    ]

    return (
        <div className="space-y-7">

            {/* Hero */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-7 text-white shadow-lg shadow-slate-900/10 sm:px-8 sm:py-8">

                <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

                <div className="relative">

                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-300">
                        <Sparkles size={14} />

                        Shop overview
                    </p>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                        Welcome back, {firstName}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        Here is a quick look at how your wholesale shop is performing today.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">

                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
                            <CalendarDays size={14} className="text-indigo-300" />

                            {dashboard.period
                                ? `${formatDate(dashboard.period.from)} — ${formatDate(dashboard.period.to)}`
                                : formatDate(new Date())}
                        </span>

                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
                            <Users size={14} className="text-indigo-300" />

                            {formatNumber(summary.total_customers)} customers
                        </span>

                        <span
                            className={`
                                inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs
                                ${lowStock.length
                                    ? 'border-amber-400/20 bg-amber-400/10 text-amber-200'
                                    : 'border-white/10 bg-white/5 text-slate-200'
                                }
                            `}
                        >
                            <AlertTriangle size={14} />

                            {lowStock.length} low stock
                        </span>

                    </div>

                </div>

            </section>


            {/* Financial summary */}
            <section className="space-y-4">

                <SectionHeading
                    title="Financial Summary"
                    description="Sales, collections and spending at a glance."
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    {financialCards.map((card) => (
                        <StatCard
                            key={card.label}
                            {...card}
                        />
                    ))}

                </div>

            </section>


            {/* Business overview */}
            <section className="space-y-4">

                <SectionHeading
                    title="Business Overview"
                    description="Profitability, stock levels and outstanding balances."
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

                    {businessCards.map((card) => (
                        <StatCard
                            key={card.label}
                            {...card}
                        />
                    ))}

                </div>

            </section>


            {/* Recent activity */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                <Panel
                    title="Recent Sales"
                    description="Latest invoices"
                    icon={Banknote}
                    tone="indigo"
                >
                    <DataTable
                        columns={salesColumns}
                        rows={recentSales}
                        emptyMessage="No recent sales."
                    />
                </Panel>

                <Panel
                    title="Recent Payments"
                    description="Latest customer payments"
                    icon={Wallet}
                    tone="emerald"
                >
                    <DataTable
                        columns={paymentColumns}
                        rows={recentPayments}
                        emptyMessage="No recent payments."
                    />
                </Panel>

            </div>


            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                <div className="xl:col-span-2">

                    <Panel
                        title="Recent Expenses"
                        description="Latest shop expenses"
                        icon={Receipt}
                        tone="rose"
                    >
                        <DataTable
                            columns={expenseColumns}
                            rows={recentExpenses}
                            emptyMessage="No recent expenses."
                        />
                    </Panel>

                </div>

                <div>

                    <Panel
                        title="Low Stock"
                        description="10 or fewer pieces remaining"
                        icon={AlertTriangle}
                        tone="amber"
                        badge={
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600 ring-1 ring-amber-100">
                                {lowStock.length} items
                            </span>
                        }
                    >
                        <DataTable
                            columns={lowStockColumns}
                            rows={lowStock}
                            emptyMessage="No low stock items."
                        />
                    </Panel>

                </div>

            </div>

        </div>
    )
}
