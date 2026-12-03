import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import useCrud from '../../hooks/useCrud'
import useAuth from '../../hooks/useAuth'
import Modal from '../../components/common/Modal'
import AddFactoryPayment from './AddFactoryPayment'

export default function FactoryPayments() {
    const { can } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()

    const {
        data: payments,
        loading,
        saving,
        fetchData: fetchPayments,
        remove,
    } = useCrud('/factory-payments')

    const {
        data: factories,
        loading: loadingFactories,
        fetchData: fetchFactories,
    } = useCrud('/factories')

    const [search, setSearch] = useState('')
    const [factoryFilter, setFactoryFilter] = useState(
        searchParams.get('factory_id') || ''
    )
    const [showModal, setShowModal] = useState(false)
    const [editingPayment, setEditingPayment] = useState(null)

    useEffect(() => {
        fetchPayments()
        fetchFactories()
    }, [fetchPayments, fetchFactories])

    const handleDelete = async (payment) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete this payment of ${Number(
                payment.amount
            ).toLocaleString()} AFN to ${
                payment.factory?.name || 'this factory'
            }?`
        )

        if (!confirmed) {
            return
        }

        const removed = await remove(payment.id)

        if (removed) {
            await fetchFactories()
        }
    }

    const openCreateModal = () => {
        setEditingPayment(null)
        setShowModal(true)
    }

    const openEditModal = (payment) => {
        setEditingPayment(payment)
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingPayment(null)
    }

    const handleSaved = async () => {
        closeModal()
        await Promise.all([fetchPayments(), fetchFactories()])
    }

    const handleFactoryFilter = (value) => {
        setFactoryFilter(value)

        if (value) {
            setSearchParams({ factory_id: value })
        } else {
            setSearchParams({})
        }
    }

    const filteredPayments = payments.filter((payment) => {
        if (
            factoryFilter &&
            String(payment.factory_id) !== String(factoryFilter)
        ) {
            return false
        }

        const searchText = search.toLowerCase()

        return (
            payment.factory?.name
                ?.toLowerCase()
                .includes(searchText) ||

            payment.notes
                ?.toLowerCase()
                .includes(searchText) ||

            String(payment.amount).includes(searchText)
        )
    })

    const summaryFactories = factoryFilter
        ? factories.filter(
              (factory) =>
                  String(factory.id) === String(factoryFilter)
          )
        : factories

    const totals = summaryFactories.reduce(
        (result, factory) => ({
            purchased:
                result.purchased +
                Number(factory.total_purchased || 0),

            paid: result.paid + Number(factory.total_paid || 0),

            due: result.due + Number(factory.total_due || 0),
        }),
        { purchased: 0, paid: 0, due: 0 }
    )

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString()

    const formatDate = (date) => {
        if (!date) return '-'

        return new Date(date).toLocaleDateString()
    }

    if (loading) {
        return (
            <div className="p-6">
                Loading factory payments...
            </div>
        )
    }

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Factory Payments
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track goods bought on credit and payments made
                        to factories
                    </p>
                </div>

                {can('factory-payments.create') && (
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        + Add Factory Payment
                    </button>
                )}

            </div>


            {/* Summary */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border bg-white p-5">
                    <div className="text-sm text-slate-500">
                        Total Purchased
                    </div>

                    <div className="mt-1 text-2xl font-bold text-slate-800">
                        {formatAmount(totals.purchased)} AFN
                    </div>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="text-sm text-slate-500">
                        Total Paid
                    </div>

                    <div className="mt-1 text-2xl font-bold text-emerald-600">
                        {formatAmount(totals.paid)} AFN
                    </div>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="text-sm text-slate-500">
                        Remaining Due
                    </div>

                    <div className="mt-1 text-2xl font-bold text-red-600">
                        {formatAmount(totals.due)} AFN
                    </div>
                </div>

            </div>


            {/* Filters */}

            <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2">

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by factory, notes or amount..."
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />

                <select
                    value={factoryFilter}
                    onChange={(e) =>
                        handleFactoryFilter(e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
                >
                    <option value="">All Factories</option>

                    {factories.map((factory) => (
                        <option
                            key={factory.id}
                            value={factory.id}
                        >
                            {factory.name}
                            {' — Due: '}
                            {formatAmount(factory.total_due)} AFN
                        </option>
                    ))}
                </select>

            </div>


            {/* Payments Table */}

            <div className="overflow-hidden rounded-xl border bg-white">

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead className="bg-slate-50">

                            <tr>

                                <th className="px-5 py-3 text-left text-sm font-semibold text-slate-600">
                                    Factory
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

                                <th className="px-5 py-3 text-right text-sm font-semibold text-slate-600">
                                    Actions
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

                                            <div className="font-medium text-slate-800">
                                                {payment.factory?.name || '-'}
                                            </div>

                                            {payment.factory?.address && (
                                                <div className="text-xs text-slate-500">
                                                    {payment.factory.address}
                                                </div>
                                            )}

                                        </td>


                                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">

                                            {formatAmount(payment.amount)} AFN

                                        </td>


                                        <td className="px-5 py-4 text-sm text-slate-600">

                                            {formatDate(payment.payment_date)}

                                        </td>


                                        <td className="px-5 py-4 text-sm text-slate-600">

                                            {payment.notes || '-'}

                                        </td>


                                        <td className="px-5 py-4">

                                            <div className="flex justify-end gap-1">

                                                {can('factory-payments.update') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(payment)
                                                        }
                                                        title="Edit Payment"
                                                        className="rounded-lg p-2 hover:bg-slate-100"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                )}

                                                {can('factory-payments.delete') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(payment)
                                                        }
                                                        disabled={saving}
                                                        title="Delete Payment"
                                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="px-5 py-10 text-center text-sm text-slate-500"
                                    >
                                        No factory payments found.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            <Modal
                open={showModal}
                onClose={closeModal}
                title={
                    editingPayment
                        ? 'Edit Factory Payment'
                        : 'Add Factory Payment'
                }
                description={
                    editingPayment
                        ? 'Update a payment made to a factory.'
                        : 'Record a payment made to a factory.'
                }
                disabled={saving}
                maxWidthClass="max-w-2xl"
            >
                <AddFactoryPayment
                    payment={editingPayment}
                    factories={factories}
                    loadingFactories={loadingFactories}
                    onClose={closeModal}
                    onSaved={handleSaved}
                />
            </Modal>

        </div>
    )
}
