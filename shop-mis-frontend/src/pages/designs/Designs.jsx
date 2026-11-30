import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
} from 'lucide-react'

import api from '../../services/api'
import useNotice from '../../hooks/useNotice'

export default function Designs() {
    const { showSuccess, showError } = useNotice()
    const [designs, setDesigns] = useState([])
    const [factories, setFactories] = useState([])
    const [colors, setColors] = useState([])

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [editingDesign, setEditingDesign] = useState(null)

    const [form, setForm] = useState({
        factory_id: '',
        name: '',
        code: '',
        notes: '',
        color_ids: [],
    })

    const fetchData = async () => {
        try {
            setLoading(true)

            const [
                designsResponse,
                factoriesResponse,
                colorsResponse,
            ] = await Promise.all([
                api.get('/designs'),
                api.get('/factories'),
                api.get('/colors'),
            ])

            setDesigns(designsResponse.data.data)
            setFactories(factoriesResponse.data.data)
            setColors(colorsResponse.data.data)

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
            factory_id: '',
            name: '',
            code: '',
            notes: '',
            color_ids: [],
        })

        setShowModal(true)
    }

    const openEditModal = (design) => {
        setEditingDesign(design)

        setForm({
            factory_id: design.factory_id || '',
            name: design.name || '',
            code: design.code || '',
            notes: design.notes || '',
            color_ids: design.colors
                ? design.colors.map((color) => color.id)
                : [],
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

    const handleColorChange = (colorId) => {
        setForm((previous) => {

            const exists = previous.color_ids.includes(colorId)

            return {
                ...previous,
                color_ids: exists
                    ? previous.color_ids.filter(
                        (id) => id !== colorId
                    )
                    : [
                        ...previous.color_ids,
                        colorId,
                    ],
            }
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const isEditing = Boolean(editingDesign)

            const response = isEditing
                ? await api.put(`/designs/${editingDesign.id}`, form)
                : await api.post('/designs', form)

            closeModal()
            fetchData()

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Design updated successfully.'
                        : 'Design created successfully.'),
                isEditing ? 'Design Updated' : 'Design Created'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to save design.',
                'Save Failed'
            )
        }
    }

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this design?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await api.delete(`/designs/${id}`)

            fetchData()

            showSuccess(
                response.data?.message ||
                    'Design deleted successfully.',
                'Design Deleted'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete design.',
                'Delete Failed'
            )
        }
    }

    const getFactoryName = (factoryId) => {
        const factory = factories.find(
            (item) => item.id === factoryId
        )

        return factory?.name || '-'
    }

    const filteredDesigns = designs.filter((design) => {

        const searchValue = search.toLowerCase()

        return (
            design.name?.toLowerCase().includes(searchValue) ||
            design.code?.toLowerCase().includes(searchValue) ||
            design.factory?.name
                ?.toLowerCase()
                .includes(searchValue)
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
                        Manage clothing designs and their colors
                    </p>
                </div>

                <button
                    onClick={openCreateModal}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                >
                    <Plus size={18} />
                    Add Design
                </button>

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
                        placeholder="Search design..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                    />

                </div>

            </div>

            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">
                        Loading designs...
                    </div>

                ) : filteredDesigns.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">
                        No designs found.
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
                                        Design
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Code
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Factory
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Colors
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

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {design.name}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {design.code}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {design.factory?.name ||
                                                    getFactoryName(
                                                        design.factory_id
                                                    )}
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex flex-wrap gap-1">

                                                    {design.colors?.length ? (

                                                        design.colors.map(
                                                            (color) => (
                                                                <span
                                                                    key={color.id}
                                                                    className="px-2 py-1 bg-slate-100 rounded-md text-xs text-slate-600"
                                                                >
                                                                    {color.name}
                                                                </span>
                                                            )
                                                        )

                                                    ) : (

                                                        <span className="text-sm text-slate-400">
                                                            No colors
                                                        </span>

                                                    )}

                                                </div>

                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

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

                    <div className="relative bg-white w-full max-w-2xl rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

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

                            {/* Factory */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Factory
                                </label>

                                <select
                                    name="factory_id"
                                    value={form.factory_id}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                                >

                                    <option value="">
                                        Select Factory
                                    </option>

                                    {factories.map((factory) => (
                                        <option
                                            key={factory.id}
                                            value={factory.id}
                                        >
                                            {factory.name}
                                        </option>
                                    ))}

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

                            {/* Code */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Design Code
                                </label>

                                <input
                                    type="text"
                                    name="code"
                                    value={form.code}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. D-125"
                                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                                />

                            </div>

                            {/* Colors */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Available Colors
                                </label>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 border rounded-lg p-3 max-h-48 overflow-y-auto">

                                    {colors.length === 0 ? (

                                        <p className="col-span-full text-sm text-slate-400 p-2">
                                            No colors available.
                                        </p>

                                    ) : (

                                        colors.map((color) => (

                                            <label
                                                key={color.id}
                                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
                                            >

                                                <input
                                                    type="checkbox"
                                                    checked={form.color_ids.includes(
                                                        color.id
                                                    )}
                                                    onChange={() =>
                                                        handleColorChange(
                                                            color.id
                                                        )
                                                    }
                                                    className="w-4 h-4"
                                                />

                                                <span className="text-sm text-slate-700">
                                                    {color.name}
                                                </span>

                                            </label>

                                        ))

                                    )}

                                </div>

                                <p className="text-xs text-slate-400 mt-1">
                                    Select all colors available for this design.
                                </p>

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