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

export default function Colors() {
    const { can } = useAuth()
    const { showSuccess, showError } = useNotice()

    const [colors, setColors] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [editingColor, setEditingColor] = useState(null)

    const [name, setName] = useState('')

    const fetchColors = async () => {
        try {
            setLoading(true)

            const response = await api.get('/colors')

            setColors(response.data.data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchColors()
    }, [])

    const openCreateModal = () => {
        setEditingColor(null)
        setName('')
        setShowModal(true)
    }

    const openEditModal = (color) => {
        setEditingColor(color)
        setName(color.name)
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingColor(null)
        setName('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const isEditing = Boolean(editingColor)

            const response = isEditing
                ? await api.put(`/colors/${editingColor.id}`, { name })
                : await api.post('/colors', { name })

            closeModal()
            fetchColors()

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Color updated successfully.'
                        : 'Color created successfully.'),
                isEditing ? 'Color Updated' : 'Color Created'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to save color.',
                'Save Failed'
            )
        }
    }

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this color?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await api.delete(`/colors/${id}`)

            fetchColors()

            showSuccess(
                response.data?.message ||
                    'Color deleted successfully.',
                'Color Deleted'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete color.',
                'Delete Failed'
            )
        }
    }

    const filteredColors = colors.filter((color) =>
        color.name
            ?.toLowerCase()
            .includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Colors
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage clothing colors
                    </p>
                </div>

                {can('colors.create') && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                        <Plus size={18} />

                        Add Color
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
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search color..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                    />

                </div>

            </div>

            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">
                        Loading colors...
                    </div>

                ) : filteredColors.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">
                        No colors found.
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
                                        Color Name
                                    </th>

                                    <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredColors.map(
                                    (color, index) => (

                                        <tr
                                            key={color.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {color.name}
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

                                                    {can('colors.update') && (
                                                        <button
                                                            onClick={() =>
                                                                openEditModal(color)
                                                            }
                                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {can('colors.delete') && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(color.id)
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

                    <div className="relative bg-white w-full max-w-md rounded-xl shadow-xl">

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <h3 className="text-lg font-semibold text-slate-800">
                                {editingColor
                                    ? 'Edit Color'
                                    : 'Add Color'}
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
                            className="p-6"
                        >

                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Color Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) =>
                                    setName(e.target.value)
                                }
                                required
                                placeholder="e.g. Black"
                                className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                            />

                            <div className="flex justify-end gap-3 mt-6">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2.5 bg-slate-900 text-white rounded-lg"
                                >
                                    {editingColor
                                        ? 'Update Color'
                                        : 'Save Color'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    )
}