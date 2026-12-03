// import { useEffect, useState } from 'react'
// import api from '../../services/api'

// export default function Customers() {
//     const [customers, setCustomers] = useState([])
//     const [loading, setLoading] = useState(true)
//     const [saving, setSaving] = useState(false)
//     const [error, setError] = useState('')
//     const [search, setSearch] = useState('')
//     const [showAddModal, setShowAddModal] = useState(false)

//     const [form, setForm] = useState({
//         name: '',
//         phone: '',
//         address: '',
//         notes: '',
//     })

//     useEffect(() => {
//         fetchCustomers()
//     }, [])

//     const fetchCustomers = async () => {
//         try {
//             setLoading(true)
//             setError('')

//             const response = await api.get('/customers')

//             console.log(
//                 'Customers API Response:',
//                 response.data
//             )

//             const data = response.data?.data

//             setCustomers(
//                 Array.isArray(data)
//                     ? data
//                     : []
//             )
//         } catch (error) {
//             console.error(
//                 'Customers API Error:',
//                 error
//             )

//             setCustomers([])
//             setError('Unable to load customers.')
//         } finally {
//             setLoading(false)
//         }
//     }

//     const handleChange = (e) => {
//         const { name, value } = e.target

//         setForm((prev) => ({
//             ...prev,
//             [name]: value,
//         }))
//     }

//     const resetForm = () => {
//         setForm({
//             name: '',
//             phone: '',
//             address: '',
//             notes: '',
//         })
//     }

//     const openAddModal = () => {
//         setError('')
//         resetForm()
//         setShowAddModal(true)
//     }

//     const closeAddModal = () => {
//         if (saving) return

//         setShowAddModal(false)
//         resetForm()
//     }

//     const handleSubmit = async (e) => {
//         e.preventDefault()

//         if (!form.name.trim()) {
//             setError('Customer name is required.')
//             return
//         }

//         try {
//             setSaving(true)
//             setError('')

//             await api.post('/customers', {
//                 name: form.name.trim(),
//                 phone: form.phone || null,
//                 address: form.address || null,
//                 notes: form.notes || null,
//             })

//             setShowAddModal(false)
//             resetForm()

//             await fetchCustomers()
//         } catch (error) {
//             console.error(
//                 'Create Customer Error:',
//                 error
//             )

//             setError(
//                 error.response?.data?.message ||
//                 'Unable to create customer.'
//             )
//         } finally {
//             setSaving(false)
//         }
//     }

//     const filteredCustomers = (customers || []).filter(
//         (customer) => {
//             const searchText =
//                 search.toLowerCase().trim()

//             return (
//                 customer.name
//                     ?.toLowerCase()
//                     .includes(searchText) ||
//                 customer.phone
//                     ?.toLowerCase()
//                     .includes(searchText) ||
//                 customer.address
//                     ?.toLowerCase()
//                     .includes(searchText)
//             )
//         }
//     )

//     return (
//         <div className="space-y-6">

//             {/* Header */}
//             <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

//                 <div>
//                     <h2 className="text-2xl font-bold text-slate-800">
//                         Customers
//                     </h2>

//                     <p className="mt-1 text-sm text-slate-500">
//                         Manage your customers and their accounts.
//                     </p>
//                 </div>

//                 <button
//                     type="button"
//                     onClick={openAddModal}
//                     className="inline-flex items-center justify-center rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
//                 >
//                     + Add Customer
//                 </button>

//             </div>

//             {/* Error */}
//             {error && !showAddModal && (
//                 <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
//                     {error}
//                 </div>
//             )}

//             {/* Customer List */}
//             <div className="overflow-hidden rounded-xl border bg-white">

//                 {/* List Header */}
//                 <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">

//                     <div>
//                         <h3 className="text-lg font-semibold text-slate-800">
//                             Customer List
//                         </h3>

//                         <p className="mt-1 text-sm text-slate-500">
//                             {filteredCustomers.length} customers
//                         </p>
//                     </div>

//                     <input
//                         type="text"
//                         value={search}
//                         onChange={(e) =>
//                             setSearch(e.target.value)
//                         }
//                         placeholder="Search customer..."
//                         className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 sm:w-72"
//                     />

//                 </div>

//                 {/* Loading */}
//                 {loading ? (
//                     <div className="p-10 text-center text-slate-500">
//                         Loading customers...
//                     </div>
//                 ) : filteredCustomers.length === 0 ? (
//                     <div className="p-10 text-center">

//                         <p className="text-slate-500">
//                             No customers found.
//                         </p>

//                         <button
//                             type="button"
//                             onClick={openAddModal}
//                             className="mt-3 text-sm font-medium text-slate-800 hover:underline"
//                         >
//                             Add your first customer
//                         </button>

//                     </div>
//                 ) : (
//                     <div className="overflow-x-auto">

//                         <table className="w-full text-left text-sm">

//                             <thead className="border-b bg-slate-50">
//                                 <tr>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         #
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Name
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Phone
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Address
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Total Sales
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Paid
//                                     </th>

//                                     <th className="px-5 py-3 font-medium text-slate-600">
//                                         Due
//                                     </th>

//                                 </tr>
//                             </thead>

//                             <tbody className="divide-y">

//                                 {filteredCustomers.map(
//                                     (customer, index) => (
//                                         <tr
//                                             key={customer.id}
//                                             className="transition hover:bg-slate-50"
//                                         >

//                                             <td className="px-5 py-4 text-slate-500">
//                                                 {index + 1}
//                                             </td>

//                                             <td className="px-5 py-4 font-medium text-slate-800">
//                                                 {customer.name}
//                                             </td>

//                                             <td className="px-5 py-4 text-slate-600">
//                                                 {customer.phone || '-'}
//                                             </td>

//                                             <td className="px-5 py-4 text-slate-600">
//                                                 {customer.address || '-'}
//                                             </td>

//                                             <td className="px-5 py-4 text-slate-700">
//                                                 {customer.sales_sum_total_amount ?? 0}
//                                             </td>

//                                             <td className="px-5 py-4 text-slate-700">
//                                                 {customer.sales_sum_paid_amount ?? 0}
//                                             </td>

//                                             <td className="px-5 py-4 font-medium text-red-600">
//                                                 {customer.sales_sum_due_amount ?? 0}
//                                             </td>

//                                         </tr>
//                                     )
//                                 )}

//                             </tbody>

//                         </table>

//                     </div>
//                 )}

//             </div>

//             {/* Add Customer Modal */}
//             {showAddModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

//                     <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

//                         {/* Modal Header */}
//                         <div className="flex items-center justify-between border-b px-6 py-4">

//                             <div>
//                                 <h3 className="text-lg font-semibold text-slate-800">
//                                     Add Customer
//                                 </h3>

//                                 <p className="mt-1 text-xs text-slate-500">
//                                     Enter customer information.
//                                 </p>
//                             </div>

//                             <button
//                                 type="button"
//                                 onClick={closeAddModal}
//                                 disabled={saving}
//                                 className="text-2xl leading-none text-slate-400 hover:text-slate-700 disabled:opacity-50"
//                             >
//                                 ×
//                             </button>

//                         </div>

//                         {/* Modal Body */}
//                         <form
//                             onSubmit={handleSubmit}
//                             className="space-y-4 p-6"
//                         >

//                             {error && (
//                                 <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
//                                     {error}
//                                 </div>
//                             )}

//                             <div>
//                                 <label className="mb-1.5 block text-sm font-medium text-slate-700">
//                                     Name
//                                 </label>

//                                 <input
//                                     type="text"
//                                     name="name"
//                                     value={form.name}
//                                     onChange={handleChange}
//                                     placeholder="Customer name"
//                                     autoFocus
//                                     className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-slate-500"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="mb-1.5 block text-sm font-medium text-slate-700">
//                                     Phone
//                                 </label>

//                                 <input
//                                     type="text"
//                                     name="phone"
//                                     value={form.phone}
//                                     onChange={handleChange}
//                                     placeholder="Phone number"
//                                     className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-slate-500"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="mb-1.5 block text-sm font-medium text-slate-700">
//                                     Address
//                                 </label>

//                                 <input
//                                     type="text"
//                                     name="address"
//                                     value={form.address}
//                                     onChange={handleChange}
//                                     placeholder="Address"
//                                     className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-slate-500"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="mb-1.5 block text-sm font-medium text-slate-700">
//                                     Notes
//                                 </label>

//                                 <textarea
//                                     name="notes"
//                                     value={form.notes}
//                                     onChange={handleChange}
//                                     placeholder="Notes"
//                                     rows="3"
//                                     className="w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-slate-500"
//                                 />
//                             </div>

//                             {/* Modal Footer */}
//                             <div className="flex justify-end gap-3 border-t pt-4">

//                                 <button
//                                     type="button"
//                                     onClick={closeAddModal}
//                                     disabled={saving}
//                                     className="rounded-lg border px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
//                                 >
//                                     Cancel
//                                 </button>

//                                 <button
//                                     type="submit"
//                                     disabled={saving}
//                                     className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
//                                 >
//                                     {saving
//                                         ? 'Saving...'
//                                         : 'Save Customer'}
//                                 </button>

//                             </div>

//                         </form>

//                     </div>

//                 </div>
//             )}

//         </div>
//     )
// }


import { useEffect, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'

import useCrud from '../../hooks/useCrud'
import useForm from '../../hooks/useForm'
import useAuth from '../../hooks/useAuth'

import Modal from '../../components/common/Modal'
import FormInput from '../../components/common/FormInput'
import FormTextarea from '../../components/common/FormTextarea'
import Button from '../../components/common/Button'

const initialForm = {
    name: '',
    phone: '',
    address: '',
    notes: '',
}

export default function Customers() {
    const { can } = useAuth()

    const {
        data: customers,
        loading,
        saving,
        error,
        setError,
        fetchData,
        create,
        update,
        remove,
    } = useCrud('/customers')

    const {
        form,
        setForm,
        handleChange,
        resetForm,
    } = useForm(initialForm)

    const [search, setSearch] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)
    const [editingCustomer, setEditingCustomer] = useState(null)

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const openAddModal = () => {
        setEditingCustomer(null)
        setError('')
        resetForm()
        setShowAddModal(true)
    }

    const openEditModal = (customer) => {
        setEditingCustomer(customer)
        setError('')
        setForm({
            name: customer.name || '',
            phone: customer.phone || '',
            address: customer.address || '',
            notes: customer.notes || '',
        })
        setShowAddModal(true)
    }

    const closeAddModal = () => {
        if (saving) return

        setShowAddModal(false)
        setEditingCustomer(null)
        resetForm()
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!form.name.trim()) {
            setError('Customer name is required.')
            return
        }

        const payload = {
            name: form.name.trim(),
            phone: form.phone || null,
            address: form.address || null,
            notes: form.notes || null,
        }

        const success = editingCustomer
            ? await update(editingCustomer.id, payload)
            : await create(payload)

        if (success) {
            closeAddModal()
        }
    }

    const handleDelete = async (customer) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.name}?`
        )

        if (!confirmed) {
            return
        }

        await remove(customer.id)
    }

    const filteredCustomers = customers.filter((customer) => {
        const searchText = search.toLowerCase().trim()

        return (
            customer.name?.toLowerCase().includes(searchText) ||
            customer.phone?.toLowerCase().includes(searchText) ||
            customer.address?.toLowerCase().includes(searchText)
        )
    })

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Customers
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your customers and their accounts.
                    </p>
                </div>

                {can('customers.create') && (
                    <Button onClick={openAddModal}>
                        + Add Customer
                    </Button>
                )}
            </div>

            {/* Error */}
            {error && !showAddModal && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Customer List */}
            <div className="overflow-hidden rounded-xl border bg-white">

                <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">
                            Customer List
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {filteredCustomers.length} customers
                        </p>
                    </div>

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search customer..."
                        className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 sm:w-72"
                    />
                </div>

                {loading ? (
                    <div className="p-10 text-center text-slate-500">
                        Loading customers...
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="p-10 text-center">
                        <p className="text-slate-500">
                            No customers found.
                        </p>

                        {can('customers.create') && (
                            <button
                                type="button"
                                onClick={openAddModal}
                                className="mt-3 text-sm font-medium text-slate-800 hover:underline"
                            >
                                Add your first customer
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">

                            <thead className="border-b bg-slate-50">
                                <tr>
                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        #
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Name
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Phone
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Address
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Total Sales
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Paid
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Due
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium text-slate-600">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {filteredCustomers.map((customer, index) => (
                                    <tr
                                        key={customer.id}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4 text-slate-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-800">
                                            {customer.name}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.phone || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.address || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {customer.sales_sum_total_amount ?? 0}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {customer.sales_sum_paid_amount ?? 0}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-red-600">
                                            {customer.sales_sum_due_amount ?? 0}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1">
                                                {can('customers.update') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                customer
                                                            )
                                                        }
                                                        title="Edit Customer"
                                                        className="p-2 hover:bg-slate-100 rounded-lg"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                )}

                                                {can('customers.delete') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(
                                                                customer
                                                            )
                                                        }
                                                        title="Delete Customer"
                                                        className="p-2 hover:bg-red-50 text-red-500 rounded-lg"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}
            </div>

            {/* Add / Edit Customer */}
            <Modal
                open={showAddModal}
                onClose={closeAddModal}
                title={
                    editingCustomer
                        ? 'Edit Customer'
                        : 'Add Customer'
                }
                description={
                    editingCustomer
                        ? 'Update customer information.'
                        : 'Enter customer information.'
                }
                disabled={saving}
            >
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 p-6"
                >

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <FormInput
                        label="Name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Customer name"
                        required
                        autoFocus
                        disabled={saving}
                    />

                    <FormInput
                        label="Phone"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Phone number"
                        disabled={saving}
                    />

                    <FormInput
                        label="Address"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="Address"
                        disabled={saving}
                    />

                    <FormTextarea
                        label="Notes"
                        name="notes"
                        value={form.notes}
                        onChange={handleChange}
                        placeholder="Notes"
                        disabled={saving}
                    />

                    <div className="flex justify-end gap-3 border-t pt-4">

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={closeAddModal}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            loading={saving}
                        >
                            {
                                editingCustomer
                                    ? 'Update Customer'
                                    : 'Save Customer'
                            }
                        </Button>

                    </div>
                </form>
            </Modal>

        </div>
    )
}