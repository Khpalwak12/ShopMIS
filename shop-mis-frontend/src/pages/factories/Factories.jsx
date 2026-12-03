import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Wallet,
    X,
} from 'lucide-react'
import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useNotice from '../../hooks/useNotice'
import Modal from '../../components/common/Modal'

export default function Factories() {
    const { can } = useAuth()
    const [factories, setFactories] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const { showSuccess, showError } = useNotice()

    const [showModal, setShowModal] = useState(false)
    const [editingFactory, setEditingFactory] = useState(null)

    const [form, setForm] = useState({
        name: '',
        phone: '',
        address: '',
        notes: '',
    })

    const [ledgerFactory, setLedgerFactory] = useState(null)
    const [ledger, setLedger] = useState(null)
    const [ledgerLoading, setLedgerLoading] = useState(false)
    const [ledgerError, setLedgerError] = useState('')

    const fetchFactories = async () => {
        try {
            setLoading(true)

            // const response = await api.get('/factories')

            // console.log('Factories API Response:', response.data)

            // const data = response.data?.data

            // setFactories(
            //     Array.isArray(data)
            //         ? data
            //         : []
            // )

            const response = await api.get('/factories')

            console.log('Factories API Response:', response.data)
            console.log('Response Type:', typeof response.data)

            const data = response.data?.data

            console.log('Factories Data:', data)

            setFactories(
                Array.isArray(data)
                    ? data
                    : []
            )

        } catch (error) {
            console.error('Factories API Error:', error)
            setFactories([])
        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        fetchFactories()
    }, [])

    const openCreateModal = () => {
        setEditingFactory(null)

        setForm({
            name: '',
            phone: '',
            address: '',
            notes: '',
        })

        setShowModal(true)
    }

    const openEditModal = (factory) => {
        setEditingFactory(factory)

        setForm({
            name: factory.name || '',
            phone: factory.phone || '',
            address: factory.address || '',
            notes: factory.notes || '',
        })

        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingFactory(null)
    }

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const isEditing = Boolean(editingFactory)

            const response = isEditing
                ? await api.put(
                      `/factories/${editingFactory.id}`,
                      form
                  )
                : await api.post('/factories', form)

            await fetchFactories()

            closeModal()

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Factory updated successfully.'
                        : 'Factory created successfully.'),
                isEditing ? 'Factory Updated' : 'Factory Created'
            )
        } catch (error) {
            console.error('Save Factory Error:', error)

            showError(
                error.response?.data?.message ||
                    'Failed to save factory.',
                'Save Failed'
            )
        }
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this factory?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await api.delete(`/factories/${id}`)

            await fetchFactories()

            showSuccess(
                response.data?.message ||
                    'Factory deleted successfully.',
                'Factory Deleted'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete factory.',
                'Delete Failed'
            )
        }
    }


    const openLedger = async (factory) => {
        setLedgerFactory(factory)
        setLedger(null)
        setLedgerError('')
        setLedgerLoading(true)

        try {
            const response = await api.get(
                `/factories/${factory.id}/ledger`
            )

            setLedger(response.data?.data || null)
        } catch (error) {
            console.error('Factory Ledger Error:', error)

            setLedgerError(
                error.response?.data?.message ||
                    'Failed to load factory statement.'
            )
        } finally {
            setLedgerLoading(false)
        }
    }

    const closeLedger = () => {
        setLedgerFactory(null)
        setLedger(null)
        setLedgerError('')
    }

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString()

    const formatDate = (date) => {
        if (!date) return '-'

        return new Date(date).toLocaleDateString()
    }


    const filteredFactories = (Array.isArray(factories) ? factories : []).filter(
        (factory) => {
            const value = search.toLowerCase()

            return (
                factory.name?.toLowerCase().includes(value) ||
                factory.phone?.toLowerCase().includes(value)
            )
        }
    )


    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Factories
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage your clothing factories
                    </p>
                </div>

                {can('factories.create') && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                    >
                        <Plus size={18} />

                        Add Factory
                    </button>
                )}

            </div>

            {/* Search */}

            <div className="bg-white border rounded-xl p-4">

                <div className="relative max-w-md">

                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search factory..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                    />

                </div>

            </div>

            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">
                        Loading factories...
                    </div>

                ) : filteredFactories.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">
                        No factories found.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full">

                            <thead className="bg-slate-50 border-b">

                                <tr>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        #
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Factory
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Phone
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Address
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Total Purchased
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Total Paid
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Remaining Due
                                    </th>

                                    <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredFactories.map(
                                    (factory, index) => (

                                        <tr
                                            key={factory.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {factory.name}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {factory.phone || '-'}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {factory.address || '-'}
                                            </td>

                                            <td className="px-6 py-4 text-sm font-medium text-slate-700">
                                                {formatAmount(
                                                    factory.total_purchased
                                                )}{' '}
                                                AFN
                                            </td>

                                            <td className="px-6 py-4 text-sm font-medium text-emerald-600">
                                                {formatAmount(
                                                    factory.total_paid
                                                )}{' '}
                                                AFN
                                            </td>

                                            <td
                                                className={`px-6 py-4 text-sm font-semibold ${
                                                    Number(
                                                        factory.total_due
                                                    ) > 0
                                                        ? 'text-red-600'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                {formatAmount(
                                                    factory.total_due
                                                )}{' '}
                                                AFN
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openLedger(
                                                                factory
                                                            )
                                                        }
                                                        title="Factory Statement"
                                                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                    >
                                                        <Wallet size={17} />
                                                    </button>

                                                    {can('factories.update') && (
                                                        <button
                                                            onClick={() =>
                                                                openEditModal(factory)
                                                            }
                                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {can('factories.delete') && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(factory.id)
                                                            }
                                                            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    )}

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Modal */}

            {showModal && (

                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={closeModal}
                    />

                    <div className="relative bg-white w-full max-w-lg rounded-xl shadow-xl">

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <h3 className="text-lg font-semibold text-slate-800">
                                {editingFactory
                                    ? 'Edit Factory'
                                    : 'Add Factory'}
                            </h3>

                            <button
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-700"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="p-6 space-y-4"
                        >

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Factory Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Phone
                                </label>

                                <input
                                    type="text"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Address
                                </label>

                                <input
                                    type="text"
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Notes
                                </label>

                                <textarea
                                    name="notes"
                                    value={form.notes}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 border rounded-lg text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                                >
                                    {editingFactory
                                        ? 'Update Factory'
                                        : 'Save Factory'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            <Modal
                open={Boolean(ledgerFactory)}
                onClose={closeLedger}
                title="Factory Statement"
                description={
                    ledgerFactory
                        ? `${ledgerFactory.name} — goods purchased, payments made and remaining due.`
                        : ''
                }
                maxWidthClass="max-w-4xl"
            >

                {ledgerLoading && (
                    <div className="p-6 text-sm text-slate-500">
                        Loading statement...
                    </div>
                )}

                {ledgerError && (
                    <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {ledgerError}
                    </div>
                )}

                {ledger && !ledgerLoading && (

                    <div className="space-y-6 p-6">

                        {/* Totals */}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                            <div className="rounded-lg bg-slate-50 p-4">
                                <div className="text-xs text-slate-500">
                                    Total Purchased
                                </div>

                                <div className="mt-1 text-lg font-bold text-slate-800">
                                    {formatAmount(
                                        ledger.factory?.total_purchased
                                    )}{' '}
                                    AFN
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-4">
                                <div className="text-xs text-slate-500">
                                    Total Paid
                                </div>

                                <div className="mt-1 text-lg font-bold text-emerald-600">
                                    {formatAmount(
                                        ledger.factory?.total_paid
                                    )}{' '}
                                    AFN
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-4">
                                <div className="text-xs text-slate-500">
                                    Remaining Due
                                </div>

                                <div className="mt-1 text-lg font-bold text-red-600">
                                    {formatAmount(
                                        ledger.factory?.total_due
                                    )}{' '}
                                    AFN
                                </div>
                            </div>

                        </div>


                        {/* Bills */}

                        <div>

                            <h4 className="mb-2 text-sm font-semibold text-slate-700">
                                Stock Bills
                            </h4>

                            <div className="overflow-hidden rounded-lg border">

                                <div className="overflow-x-auto">

                                    <table className="w-full">

                                        <thead className="bg-slate-50">

                                            <tr>

                                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">
                                                    Bill Number
                                                </th>

                                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">
                                                    Date
                                                </th>

                                                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">
                                                    Total
                                                </th>

                                                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">
                                                    Paid
                                                </th>

                                                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">
                                                    Due
                                                </th>

                                            </tr>

                                        </thead>

                                        <tbody className="divide-y">

                                            {ledger.stock_entries?.length > 0 ? (

                                                ledger.stock_entries.map(
                                                    (entry) => (

                                                        <tr key={entry.id}>

                                                            <td className="px-4 py-2.5 text-sm text-slate-700">
                                                                {entry.bill_number}
                                                            </td>

                                                            <td className="px-4 py-2.5 text-sm text-slate-600">
                                                                {formatDate(
                                                                    entry.entry_date
                                                                )}
                                                            </td>

                                                            <td className="px-4 py-2.5 text-right text-sm text-slate-700">
                                                                {formatAmount(
                                                                    entry.total_amount
                                                                )}{' '}
                                                                AFN
                                                            </td>

                                                            <td className="px-4 py-2.5 text-right text-sm text-emerald-600">
                                                                {formatAmount(
                                                                    entry.paid_amount
                                                                )}{' '}
                                                                AFN
                                                            </td>

                                                            <td
                                                                className={`px-4 py-2.5 text-right text-sm font-semibold ${
                                                                    Number(
                                                                        entry.due_amount
                                                                    ) > 0
                                                                        ? 'text-red-600'
                                                                        : 'text-slate-500'
                                                                }`}
                                                            >
                                                                {formatAmount(
                                                                    entry.due_amount
                                                                )}{' '}
                                                                AFN
                                                            </td>

                                                        </tr>

                                                    )
                                                )

                                            ) : (

                                                <tr>
                                                    <td
                                                        colSpan="5"
                                                        className="px-4 py-6 text-center text-sm text-slate-500"
                                                    >
                                                        No stock bills from this factory.
                                                    </td>
                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                            <p className="mt-2 text-xs text-slate-500">
                                Payments are applied to the oldest bills
                                first.
                            </p>

                        </div>


                        {/* Payments */}

                        <div>

                            <h4 className="mb-2 text-sm font-semibold text-slate-700">
                                Payment History
                            </h4>

                            <div className="overflow-hidden rounded-lg border">

                                <div className="overflow-x-auto">

                                    <table className="w-full">

                                        <thead className="bg-slate-50">

                                            <tr>

                                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">
                                                    Date
                                                </th>

                                                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">
                                                    Amount
                                                </th>

                                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">
                                                    Notes
                                                </th>

                                            </tr>

                                        </thead>

                                        <tbody className="divide-y">

                                            {ledger.payments?.length > 0 ? (

                                                ledger.payments.map(
                                                    (payment) => (

                                                        <tr key={payment.id}>

                                                            <td className="px-4 py-2.5 text-sm text-slate-600">
                                                                {formatDate(
                                                                    payment.payment_date
                                                                )}
                                                            </td>

                                                            <td className="px-4 py-2.5 text-right text-sm font-medium text-slate-800">
                                                                {formatAmount(
                                                                    payment.amount
                                                                )}{' '}
                                                                AFN
                                                            </td>

                                                            <td className="px-4 py-2.5 text-sm text-slate-600">
                                                                {payment.notes || '-'}
                                                            </td>

                                                        </tr>

                                                    )
                                                )

                                            ) : (

                                                <tr>
                                                    <td
                                                        colSpan="3"
                                                        className="px-4 py-6 text-center text-sm text-slate-500"
                                                    >
                                                        No payments recorded yet.
                                                    </td>
                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </div>

                    </div>

                )}

            </Modal>

        </div>
    )
}