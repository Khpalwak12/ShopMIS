import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
} from 'lucide-react'

import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useNotice from '../../hooks/useNotice'

export default function DesignItems() {
    const { can } = useAuth()
    const { showSuccess, showError } = useNotice()

    const [designs, setDesigns] = useState([])
    const [designTypes, setDesignTypes] = useState([])

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [editingDesign, setEditingDesign] = useState(null)

    const [form, setForm] = useState({
        design_type_id: '',
        name: '',
        notes: '',
    })

    const fetchData = async () => {
        try {
            setLoading(true)

            const [designsResponse, designTypesResponse] =
                await Promise.all([
                    api.get('/design-items'),
                    api.get('/designs'),
                ])

            setDesigns(designsResponse.data.data)
            setDesignTypes(designTypesResponse.data.data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const openCreateModal = () => {
        setEditingDesign(null)

        setForm({
            design_type_id: designTypes[0]?.id || '',
            name: '',
            notes: '',
        })

        setShowModal(true)
    }

    const openEditModal = (design) => {
        setEditingDesign(design)

        setForm({
            design_type_id: design.design_type_id || '',
            name: design.name || '',
            notes: design.notes || '',
        })

        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingDesign(null)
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
            const isEditing = Boolean(editingDesign)

            const response = isEditing
                ? await api.put(
                      `/design-items/${editingDesign.id}`,
                      form
                  )
                : await api.post('/design-items', form)

            closeModal()
            fetchData()

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Designs updated successfully.'
                        : 'Designs created successfully.'),
                isEditing ? 'Designs Updated' : 'Designs Created'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to save Designs.',
                'Save Failed'
            )
        }
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this Design?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await api.delete(`/design-items/${id}`)

            fetchData()

            showSuccess(
                response.data?.message ||
                    'Designs deleted successfully.',
                'Designs Deleted'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete Designs.',
                'Delete Failed'
            )
        }
    }

    const getDesignTypeName = (designTypeId) =>
        designTypes.find(
            (designType) => designType.id === designTypeId
        )?.name || '-'

    const filteredDesigns = designs.filter((design) => {
        const term = search.toLowerCase()

        return (
            design.name?.toLowerCase().includes(term) ||
            design.notes?.toLowerCase().includes(term) ||
            getDesignTypeName(design.design_type_id)
                .toLowerCase()
                .includes(term)
        )
    })

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Designs
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage designs by type
                    </p>
                </div>

                {can('design-items.create') && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                    >
                        <Plus size={18} />
                        Add Design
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
                        placeholder="Search Designs..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                    />

                </div>

            </div>

            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">
                        Loading Designs...
                    </div>

                ) : filteredDesigns.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">
                        No Designs found.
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
                                        Designs Type
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Design Name
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Notes
                                    </th>

                                    <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredDesigns.map(
                                    (design, index) => (

                                        <tr
                                            key={design.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-700">
                                                {getDesignTypeName(
                                                    design.design_type_id
                                                )}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {design.name}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {design.notes || '-'}
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

                                                    {can('design-items.update') && (
                                                        <button
                                                            onClick={() =>
                                                                openEditModal(
                                                                    design
                                                                )
                                                            }
                                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {can('design-items.delete') && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    design.id
                                                                )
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

                    <div className="relative bg-white w-full max-w-lg rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <h3 className="text-lg font-semibold text-slate-800">
                                {editingDesign
                                    ? 'Edit Design'
                                    : 'Add Design'}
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
                            className="p-6 space-y-5"
                        >

                            {/* Designs Type */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Designs Type
                                </label>

                                <select
                                    name="design_type_id"
                                    value={form.design_type_id}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                                >

                                    <option value="">
                                        Select Designs Type
                                    </option>

                                    {designTypes.map(
                                        (designType) => (
                                            <option
                                                key={designType.id}
                                                value={designType.id}
                                            >
                                                {designType.name}
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            {/* Design Name */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Design Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Summer Dress"
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />

                            </div>

                            {/* Notes */}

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

                            {/* Buttons */}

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
                                    {editingDesign
                                        ? 'Update Design'
                                        : 'Save Design'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    )
}
