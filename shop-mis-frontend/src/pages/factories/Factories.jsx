import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
} from 'lucide-react'
import api from '../../services/api'

export default function Factories() {
    const [factories, setFactories] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [editingFactory, setEditingFactory] = useState(null)
    const [notice, setNotice] = useState(null)

    const [form, setForm] = useState({
        name: '',
        phone: '',
        address: '',
        notes: '',
    })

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

    useEffect(() => {
        if (!notice?.autoClose) {
            return
        }

        const timer = window.setTimeout(() => {
            setNotice(null)
        }, 3000)

        return () => window.clearTimeout(timer)
    }, [notice])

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
            if (editingFactory) {
                await api.put(
                    `/factories/${editingFactory.id}`,
                    form
                )
            } else {
                await api.post(
                    '/factories',
                    form
                )
            }

            await fetchFactories()

            closeModal()
        } catch (error) {
            console.error('Save Factory Error:', error)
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
            setNotice(null)

            const response = await api.delete(`/factories/${id}`)

            await fetchFactories()

            setNotice({
                type: 'success',
                autoClose: true,
                message:
                    response.data?.message ||
                    'Factory deleted successfully.',
            })
        } catch (error) {
            console.error(error)

            setNotice({
                type: 'error',
                autoClose: false,
                message:
                    error.response?.data?.message ||
                    'Failed to delete factory.',
            })
        }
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

                <button
                    onClick={openCreateModal}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                >
                    <Plus size={18} />

                    Add Factory
                </button>

            </div>

            {/* Notice Dialog */}
            {notice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setNotice(null)}
                    />

                    <div className="relative w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl">
                        <button
                            type="button"
                            onClick={() => setNotice(null)}
                            className="absolute right-3 top-3 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Close message"
                        >
                            <X size={18} />
                        </button>

                        <div
                            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                                notice.type === 'success'
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-red-100 text-red-600'
                            }`}
                        >
                            {notice.type === 'success' ? (
                                <CheckCircle2 size={26} />
                            ) : (
                                <X size={26} />
                            )}
                        </div>

                        <h3 className="mt-4 text-base font-semibold text-slate-800">
                            {notice.type === 'success'
                                ? 'Factory Deleted'
                                : 'Delete Failed'}
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            {notice.message}
                        </p>

                        {notice.autoClose && (
                            <p className="mt-3 text-xs text-slate-400">
                                This window will close automatically.
                            </p>
                        )}
                    </div>
                </div>
            )}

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

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

                                                    <button
                                                        onClick={() =>
                                                            openEditModal(factory)
                                                        }
                                                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(factory.id)
                                                        }
                                                        className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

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

        </div>
    )
}