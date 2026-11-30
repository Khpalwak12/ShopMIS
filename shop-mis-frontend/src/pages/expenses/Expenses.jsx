import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function Expenses() {
    const [expenses, setExpenses] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        fetchExpenses()
    }, [])

    const fetchExpenses = async () => {
        try {
            setLoading(true)

            const response = await api.get('/expenses')

            const data = response.data?.data

            setExpenses(
                Array.isArray(data)
                    ? data
                    : []
            )
        } catch (error) {
            console.error('Expenses API Error:', error)
            setExpenses([])
        } finally {
            setLoading(false)
        }
    }

    const filteredExpenses = expenses.filter((expense) => {
        const searchText = search.toLowerCase()

        return (
            expense.category?.name
                ?.toLowerCase()
                .includes(searchText) ||

            expense.description
                ?.toLowerCase()
                .includes(searchText) ||

            String(expense.amount)
                .includes(searchText)
        )
    })

    const formatDate = (date) => {
        if (!date) return '-'

        return new Date(date).toLocaleDateString()
    }

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString()
    }

    const totalExpenses = filteredExpenses.reduce(
        (total, expense) =>
            total + Number(expense.amount || 0),
        0
    )

    if (loading) {
        return (
            <div className="p-6">
                Loading expenses...
            </div>
        )
    }

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Expenses
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage and track business expenses
                    </p>
                </div>

                <Link
                    to="/expenses/create"
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                    + Add Expense
                </Link>

            </div>


            {/* Summary */}

            <div className="rounded-xl border bg-white p-5">

                <div className="text-sm text-slate-500">
                    Total Expenses
                </div>

                <div className="mt-1 text-2xl font-bold text-slate-800">
                    {formatAmount(totalExpenses)} AFN
                </div>

            </div>


            {/* Search */}

            <div className="rounded-xl border bg-white p-4">

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by category, description or amount..."
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />

            </div>


            {/* Table */}

            <div className="overflow-hidden rounded-xl border bg-white">

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead className="bg-slate-50">

                            <tr>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    #
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Category
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Amount
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Date
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Description
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y">

                            {filteredExpenses.length > 0 ? (

                                filteredExpenses.map((expense, index) => (

                                    <tr
                                        key={expense.id}
                                        className="transition hover:bg-slate-50"
                                    >

                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4 text-sm font-medium text-slate-800">
                                            {expense.category?.name || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                                            {formatAmount(expense.amount)} AFN
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {formatDate(expense.expense_date)}
                                        </td>

                                        <td className="max-w-xs px-5 py-4 text-sm text-slate-600">
                                            {expense.description || '-'}
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="px-5 py-10 text-center text-sm text-slate-500"
                                    >
                                        No expenses found.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    )
}