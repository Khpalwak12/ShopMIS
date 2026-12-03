import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
} from 'lucide-react'

import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useNotice from '../../hooks/useNotice'

export default function Stock() {
    const { can } = useAuth()
    const { showSuccess, showError } = useNotice()

    const [stockEntries, setStockEntries] = useState([])
    const [factories, setFactories] = useState([])
    const [designs, setDesigns] = useState([])
    const [designItems, setDesignItems] = useState([])
    const [colors, setColors] = useState([])

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [showDetails, setShowDetails] = useState(false)

    const [selectedEntry, setSelectedEntry] = useState(null)
    const [editingEntry, setEditingEntry] = useState(null)

    const [form, setForm] = useState({
        factory_id: '',
        bill_number: '',
        entry_date: new Date().toISOString().split('T')[0],
        notes: '',
        items: [],
    })

    const fetchData = async () => {
        try {
            setLoading(true)

            const [
                stockResponse,
                factoriesResponse,
                designsResponse,
                designItemsResponse,
                colorsResponse,
            ] = await Promise.all([
                api.get('/stock-entries'),
                api.get('/factories'),
                api.get('/designs'),
                api.get('/design-items'),
                api.get('/colors'),
            ])

            setStockEntries(stockResponse.data.data)
            setFactories(factoriesResponse.data.data)
            setDesigns(designsResponse.data.data)
            setDesignItems(designItemsResponse.data.data)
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
        setEditingEntry(null)

        setForm({
            factory_id: '',
            bill_number: '',
            entry_date: new Date()
                .toISOString()
                .split('T')[0],
            notes: '',
            items: [],
        })

        setShowModal(true)
    }

    const openEditModal = (entry) => {
        setEditingEntry(entry)

        setForm({
            factory_id: entry.factory_id || '',
            bill_number: entry.bill_number || '',
            entry_date: entry.entry_date
                ? String(entry.entry_date).slice(0, 10)
                : '',
            notes: entry.notes || '',
            items: (entry.items || []).map((item) => ({
                design_id:
                    item.design_item?.design_type_id || '',
                design_item_id: item.design_item_id || '',
                cost_price: item.cost_price || '',
                colors: (item.colors || []).map((color) => ({
                    color_id: color.color_id,
                    quantity: color.quantity,
                })),
            })),
        })

        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingEntry(null)
    }

    const addItem = () => {
        setForm((previous) => ({
            ...previous,
            items: [
                ...previous.items,
                {
                    design_id: '',
                    design_item_id: '',
                    cost_price: '',
                    colors: [],
                },
            ],
        }))
    }

    const removeItem = (index) => {
        setForm((previous) => ({
            ...previous,
            items: previous.items.filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }))
    }

    const handleDesignTypeChange = (index, value) => {
        setForm((previous) => {

            const items = [...previous.items]

            items[index] = {
                ...items[index],
                design_id: value,
                design_item_id: '',
            }

            return {
                ...previous,
                items,
            }
        })
    }

    const updateItem = (index, field, value) => {
        setForm((previous) => {

            const items = [...previous.items]

            items[index] = {
                ...items[index],
                [field]: value,
            }

            return {
                ...previous,
                items,
            }
        })
    }

    const addColorToItem = (itemIndex) => {
        setForm((previous) => {

            const items = [...previous.items]

            items[itemIndex] = {
                ...items[itemIndex],
                colors: [
                    ...(items[itemIndex].colors || []),
                    {
                        color_id: '',
                        quantity: '',
                    },
                ],
            }

            return {
                ...previous,
                items,
            }
        })
    }

    const removeColorFromItem = (
        itemIndex,
        colorIndex
    ) => {
        setForm((previous) => {

            const items = [...previous.items]

            items[itemIndex] = {
                ...items[itemIndex],
                colors: items[itemIndex].colors.filter(
                    (_, index) =>
                        index !== colorIndex
                ),
            }

            return {
                ...previous,
                items,
            }
        })
    }

    const updateItemColor = (
        itemIndex,
        colorIndex,
        field,
        value
    ) => {
        setForm((previous) => {

            const items = [...previous.items]

            const colors = [
                ...items[itemIndex].colors,
            ]

            colors[colorIndex] = {
                ...colors[colorIndex],
                [field]: value,
            }

            items[itemIndex] = {
                ...items[itemIndex],
                colors,
            }

            return {
                ...previous,
                items,
            }
        })
    }

    const getItemTotal = (item) => {
        return item.colors.reduce(
            (total, color) =>
                total + Number(color.quantity || 0),
            0
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {

            const payload = {
                ...form,

                items: form.items.map((item) => ({
                    ...item,

                    design_id: Number(item.design_id),

                    design_item_id: Number(item.design_item_id),

                    total_quantity: item.colors.reduce(
                        (total, color) =>
                            total + Number(color.quantity || 0),
                        0
                    ),

                    colors: item.colors.map((color) => ({
                        color_id: Number(color.color_id),
                        quantity: Number(color.quantity),
                    })),
                })),
            }

            const isEditing = Boolean(editingEntry)

            const response = isEditing
                ? await api.put(
                      `/stock-entries/${editingEntry.id}`,
                      payload
                  )
                : await api.post('/stock-entries', payload)

            closeModal()
            fetchData()

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Stock entry updated successfully.'
                        : 'Stock entry created successfully.'),
                isEditing ? 'Stock Updated' : 'Stock Created'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to save stock entry.',
                'Save Failed'
            )
        }
    }

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this stock entry?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await api.delete(
                `/stock-entries/${id}`
            )

            fetchData()

            showSuccess(
                response.data?.message ||
                    'Stock entry deleted successfully.',
                'Stock Deleted'
            )
        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete stock entry.',
                'Delete Failed'
            )
        }
    }

    const openDetails = (entry) => {
        setSelectedEntry(entry)
        setShowDetails(true)
    }

    const formatDate = (date) =>
        date ? String(date).slice(0, 10) : '-'

    const formatColorQuantities = (item) => {
        const values = (item.colors || []).map((color) => {
            const colorName =
                color.color?.name ||
                colors.find(
                    (option) =>
                        option.id === Number(color.color_id)
                )?.name ||
                '-'

            return `${colorName} ${color.quantity ?? '-'}`
        })

        return values.length ? values.join(', ') : '-'
    }

    const formatLineTotal = (item) => {
        if (
            item.cost_price === '' ||
            item.cost_price === null ||
            item.total_quantity === '' ||
            item.total_quantity === null
        ) {
            return '-'
        }

        const costPrice = Number(item.cost_price)
        const quantity = Number(item.total_quantity)

        if (
            !Number.isFinite(costPrice) ||
            !Number.isFinite(quantity)
        ) {
            return '-'
        }

        return (costPrice * quantity).toFixed(2)
    }

    const getEntryValues = (entry, getValue) => {
        const values = (entry.items || []).map((item) => {
            const value = getValue(item)

            return value === '' || value === null || value === undefined
                ? '-'
                : String(value)
        })

        return values.length ? values.join(', ') : '-'
    }

    const filteredEntries = stockEntries.filter(
        (entry) => {

            const value =
                search.toLowerCase()

            return (
                entry.bill_number
                    ?.toLowerCase()
                    .includes(value) ||

                entry.factory?.name
                    ?.toLowerCase()
                    .includes(value)
            )
        }
    )

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Stock Entries
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Record products received from factories
                    </p>
                </div>

                {can('stock.create') && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                        <Plus size={18} />
                        Add Stock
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
                        placeholder="Search bill or factory..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-slate-300"
                    />

                </div>

            </div>

            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">
                        Loading stock entries...
                    </div>

                ) : filteredEntries.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">
                        No stock entries found.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full">

                            <thead className="bg-slate-50 border-b">

                                <tr>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Bill Number
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Factory
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Designs Type
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Designs
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Cost Price
                                    </th>

                                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                                        Quantity
                                    </th>

                                    <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredEntries.map(
                                    (entry) => (

                                        <tr
                                            key={entry.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {entry.bill_number}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {entry.factory?.name || '-'}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {getEntryValues(
                                                    entry,
                                                    (item) =>
                                                        item.design_item
                                                            ?.design_type?.name
                                                )}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {getEntryValues(
                                                    entry,
                                                    (item) =>
                                                        item.design_item?.name
                                                )}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {getEntryValues(
                                                    entry,
                                                    (item) => item.cost_price
                                                )}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {getEntryValues(
                                                    entry,
                                                    (item) =>
                                                        item.total_quantity
                                                )}
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-2">

                                                    <button
                                                        onClick={() =>
                                                            openDetails(entry)
                                                        }
                                                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {can('stock.update') && (
                                                        <button
                                                            onClick={() =>
                                                                openEditModal(entry)
                                                            }
                                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {can('stock.delete') && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(entry.id)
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

            {/* Create Modal */}

            {showModal && (

                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={closeModal}
                    />

                    <div className="relative bg-white w-full max-w-5xl rounded-xl shadow-xl max-h-[92vh] overflow-y-auto">

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <div>
                                <h3 className="text-lg font-semibold text-slate-800">
                                    {editingEntry
                                        ? 'Edit Stock Entry'
                                        : 'Add Stock Entry'}
                                </h3>

                                <p className="text-xs text-slate-500 mt-1">
                                    {editingEntry
                                        ? 'Update products received from factory'
                                        : 'Record products received from factory'}
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-700"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="p-6 space-y-6"
                        >

                            {/* Entry Information */}

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Factory
                                    </label>

                                    <select
                                        value={form.factory_id}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                factory_id:
                                                    e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full border rounded-lg px-3 py-2.5 bg-white"
                                    >

                                        <option value="">
                                            Select Factory
                                        </option>

                                        {factories.map(
                                            (factory) => (
                                                <option
                                                    key={factory.id}
                                                    value={factory.id}
                                                >
                                                    {factory.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Bill Number
                                    </label>

                                    <input
                                        type="text"
                                        value={form.bill_number}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                bill_number:
                                                    e.target.value,
                                            })
                                        }
                                        required
                                        placeholder="Factory bill number"
                                        className="w-full border rounded-lg px-3 py-2.5"
                                    />

                                </div>

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Entry Date
                                    </label>

                                    <input
                                        type="date"
                                        value={form.entry_date}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                entry_date:
                                                    e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full border rounded-lg px-3 py-2.5"
                                    />

                                </div>

                            </div>

                            {/* Items */}

                            <div className="space-y-4">

                                <div className="flex items-center justify-between">

                                    <h4 className="font-semibold text-slate-800">
                                        Products
                                    </h4>

                                    <button
                                        type="button"
                                        onClick={addItem}
                                        className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-sm"
                                    >
                                        <Plus size={16} />
                                        Add Design
                                    </button>

                                </div>

                                {form.items.length === 0 && (

                                    <div className="border border-dashed rounded-lg p-8 text-center text-slate-400">
                                        Add at least one Designs Type.
                                    </div>

                                )}

                                {form.items.map(
                                    (item, itemIndex) => (

                                        <div
                                            key={itemIndex}
                                            className="border rounded-xl p-4 space-y-4"
                                        >

                                            <div className="flex items-center justify-between">

                                                <h5 className="font-medium text-slate-700">
                                                    Design #{itemIndex + 1}
                                                </h5>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(
                                                            itemIndex
                                                        )
                                                    }
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                                <div>

                                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                                        Designs Type
                                                    </label>

                                                    <select
                                                        value={item.design_id}
                                                        onChange={(e) =>
                                                            handleDesignTypeChange(
                                                                itemIndex,
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                        className="w-full border rounded-lg px-3 py-2.5 bg-white"
                                                    >

                                                        <option value="">
                                                            Select Designs Type
                                                        </option>

                                                        {designs.map(
                                                            (design) => (
                                                                <option
                                                                    key={
                                                                        design.id
                                                                    }
                                                                    value={
                                                                        design.id
                                                                    }
                                                                >
                                                                    {design.name}
                                                                </option>
                                                            )
                                                        )}

                                                    </select>

                                                </div>

                                                <div>

                                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                                        Designs
                                                    </label>

                                                    <select
                                                        value={
                                                            item.design_item_id
                                                        }
                                                        onChange={(e) =>
                                                            updateItem(
                                                                itemIndex,
                                                                'design_item_id',
                                                                e.target.value
                                                            )
                                                        }
                                                        disabled={
                                                            !item.design_id
                                                        }
                                                        required
                                                        className="w-full border rounded-lg px-3 py-2.5 bg-white"
                                                    >

                                                        <option value="">
                                                            Select Designs
                                                        </option>

                                                        {designItems
                                                            .filter(
                                                                (designItem) =>
                                                                    Number(
                                                                        designItem.design_type_id
                                                                    ) ===
                                                                    Number(
                                                                        item.design_id
                                                                    )
                                                            )
                                                            .map(
                                                                (
                                                                    designItem
                                                                ) => (
                                                                    <option
                                                                        key={
                                                                            designItem.id
                                                                        }
                                                                        value={
                                                                            designItem.id
                                                                        }
                                                                    >
                                                                        {
                                                                            designItem.name
                                                                        }
                                                                    </option>
                                                                )
                                                            )}

                                                    </select>

                                                </div>

                                                <div>

                                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                                        Cost Price
                                                    </label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            item.cost_price
                                                        }
                                                        onChange={(e) =>
                                                            updateItem(
                                                                itemIndex,
                                                                'cost_price',
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                        placeholder="850"
                                                        className="w-full border rounded-lg px-3 py-2.5"
                                                    />

                                                </div>

                                            </div>

                                            {/* Colors */}

                                            <div>

                                                <div className="flex items-center justify-between mb-2">

                                                    <label className="text-sm font-medium text-slate-700">
                                                        Colors & Quantities
                                                    </label>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addColorToItem(
                                                                itemIndex
                                                            )
                                                        }
                                                        className="text-sm text-slate-700 hover:underline"
                                                    >
                                                        + Add Color
                                                    </button>

                                                </div>

                                                <div className="space-y-2">

                                                    {item.colors.map(
                                                        (
                                                            color,
                                                            colorIndex
                                                        ) => (

                                                            <div
                                                                key={
                                                                    colorIndex
                                                                }
                                                                className="grid grid-cols-[1fr_140px_auto] gap-2"
                                                            >

                                                                <select
                                                                    value={
                                                                        color.color_id
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        updateItemColor(
                                                                            itemIndex,
                                                                            colorIndex,
                                                                            'color_id',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    required
                                                                    className="border rounded-lg px-3 py-2.5 bg-white"
                                                                >

                                                                    <option value="">
                                                                        Select Color
                                                                    </option>

                                                                    {colors
                                                                        .filter(
                                                                            (availableColor) =>
                                                                                item.colors.every(
                                                                                    (
                                                                                        selectedColor,
                                                                                        selectedIndex
                                                                                    ) =>
                                                                                        selectedIndex ===
                                                                                            colorIndex ||
                                                                                        Number(
                                                                                            selectedColor.color_id
                                                                                        ) !==
                                                                                            availableColor.id
                                                                                )
                                                                        )
                                                                        .map(
                                                                            (
                                                                                availableColor
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        availableColor.id
                                                                                    }
                                                                                    value={
                                                                                        availableColor.id
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        availableColor.name
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}

                                                                </select>

                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    value={
                                                                        color.quantity
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        updateItemColor(
                                                                            itemIndex,
                                                                            colorIndex,
                                                                            'quantity',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    required
                                                                    placeholder="Quantity"
                                                                    className="border rounded-lg px-3 py-2.5"
                                                                />

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        removeColorFromItem(
                                                                            itemIndex,
                                                                            colorIndex
                                                                        )
                                                                    }
                                                                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg"
                                                                >
                                                                    <Trash2
                                                                        size={
                                                                            17
                                                                        }
                                                                    />
                                                                </button>

                                                            </div>

                                                        )
                                                    )}

                                                </div>

                                            </div>

                                            {/* Total */}

                                            <div className="flex justify-end">

                                                <div className="text-sm text-slate-600">

                                                    Total Quantity:

                                                    <span className="font-bold text-slate-900 ml-2">
                                                        {getItemTotal(item)}
                                                    </span>

                                                </div>

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                            {/* Notes */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Notes
                                </label>

                                <textarea
                                    value={form.notes}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            notes: e.target.value,
                                        })
                                    }
                                    rows="3"
                                    className="w-full border rounded-lg px-3 py-2.5"
                                />

                            </div>

                            {/* Buttons */}

                            <div className="flex justify-end gap-3 pt-3 border-t">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                                >
                                    {editingEntry
                                        ? 'Update Stock'
                                        : 'Save Stock'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* Details Modal */}

            {showDetails && selectedEntry && (

                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() =>
                            setShowDetails(false)
                        }
                    />

                    <div className="relative bg-white w-full max-w-4xl rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <div>

                                <h3 className="text-lg font-semibold text-slate-800">
                                    Stock Details
                                </h3>

                                <p className="text-sm text-slate-500">
                                    Bill #{selectedEntry.bill_number}
                                </p>

                            </div>

                            <button
                                onClick={() =>
                                    setShowDetails(false)
                                }
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <div className="p-6 space-y-5">

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Factory
                                    </p>

                                    <p className="font-medium">
                                        {selectedEntry.factory?.name || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Bill Number
                                    </p>

                                    <p className="font-medium">
                                        {selectedEntry.bill_number}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Date
                                    </p>

                                    <p className="font-medium">
                                        {formatDate(
                                            selectedEntry.entry_date
                                        )}
                                    </p>
                                </div>

                            </div>

                            <div className="overflow-x-auto border rounded-lg">

                                <table className="w-full">

                                    <thead className="bg-slate-50">

                                        <tr>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Designs Type
                                            </th>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Designs
                                            </th>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Color / Quantity
                                            </th>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Cost Price
                                            </th>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Quantity
                                            </th>

                                            <th className="text-left px-4 py-3 text-sm">
                                                Total Price
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {selectedEntry.items?.map(
                                            (item) => (

                                                <tr
                                                    key={item.id}
                                                    className="border-t"
                                                >

                                                    <td className="px-4 py-3">
                                                        {item.design_item
                                                            ?.design_type?.name ||
                                                            '-'}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        {item.design_item?.name ||
                                                            '-'}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        {formatColorQuantities(
                                                            item
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        {item.cost_price}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        {item.total_quantity}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        {formatLineTotal(item)}
                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>
    )
}