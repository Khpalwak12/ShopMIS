import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function Payments() {
    const [payments, setPayments] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        fetchPayments()
    }, [])

    const fetchPayments = async () => {
        try {
            setLoading(true)

            const response = await api.get('/payments')

            const data = response.data?.data

            setPayments(
                Array.isArray(data)
                    ? data
                    : []
            )
        } catch (error) {
            console.error('Payments API Error:', error)

            setPayments([])
        } finally {
            setLoading(false)
        }
    }

    const filteredPayments = payments.filter((payment) => {
        const searchText = search.toLowerCase()

        return (
            payment.customer?.name
                ?.toLowerCase()
                .includes(searchText) ||

            payment.sale?.invoice_number
                ?.toLowerCase()
                .includes(searchText) ||

            String(payment.amount)
                .includes(searchText)
        )
    })

    const formatDate = (date) => {
        if (!date) return '-'

        return new Date(date).toLocaleDateString()
    }

    if (loading) {
        return (
            <div className="p-6">
                Loading payments...
            </div>
        )
    }

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Payments
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage customer payments
                    </p>
                </div>

                <Link
                    to="/payments/create"
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    + Add Payment
                </Link>

            </div>


            {/* Search */}

            <div className="rounded-xl border bg-white p-4">

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by customer, invoice or amount..."
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />

            </div>


            {/* Payments Table */}

            <div className="overflow-hidden rounded-xl border bg-white">

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead className="bg-slate-50">

                            <tr>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Customer
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Invoice
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Amount
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Payment Date
                                </th>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Notes
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y">

                            {filteredPayments.length > 0 ? (

                                filteredPayments.map((payment) => (

                                    <tr
                                        key={payment.id}
                                        className="hover:bg-slate-50"
                                    >

                                        <td className="px-5 py-4 text-sm text-slate-700">

                                            {payment.customer?.name || 'Walk-in Customer'}

                                        </td>


                                        <td className="px-5 py-4 text-sm text-slate-700">

                                            {payment.sale?.invoice_number || '-'}

                                        </td>


                                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">

                                            {Number(payment.amount).toLocaleString()} AFN

                                        </td>


                                        <td className="px-5 py-4 text-sm text-slate-600">

                                            {formatDate(payment.payment_date)}

                                        </td>


                                        <td className="px-5 py-4 text-sm text-slate-600">

                                            {payment.notes || '-'}

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="px-5 py-10 text-center text-sm text-slate-500"
                                    >
                                        No payments found.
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