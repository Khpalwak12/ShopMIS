import { useEffect, useState } from 'react'
import {
    Plus,
    Search,
    Eye,
    Pencil,
    X,
    Trash2,
    Printer,
} from 'lucide-react'

import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useNotice from '../../hooks/useNotice'
import SaleInvoice from './SaleInvoice'

export default function Sales() {
    const { can } = useAuth()
    const { showSuccess, showError } = useNotice()

    const [sales, setSales] = useState([])
    const [customers, setCustomers] = useState([])
    const [designTypes, setDesignTypes] = useState([])
    const [designItems, setDesignItems] = useState([])
    const [designStocks, setDesignStocks] = useState({})

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [showDetails, setShowDetails] = useState(false)

    const [selectedSale, setSelectedSale] = useState(null)
    const [editingSale, setEditingSale] = useState(null)

    const [billPrompt, setBillPrompt] = useState(null)
    const [invoiceSale, setInvoiceSale] = useState(null)
    const [autoPrint, setAutoPrint] = useState(false)

    const [form, setForm] = useState({
        customer_id: '',
        sale_date: new Date()
            .toISOString()
            .slice(0, 10),

        paid_amount: '',
        notes: '',

        items: [],
    })


    // ------------------------------------------------
    // Load Data
    // ------------------------------------------------

    const formatDate = (date) =>
        date ? String(date).slice(0, 10) : '-'

    const fetchData = async () => {

        try {

            setLoading(true)

            const [
                salesResponse,
                customersResponse,
                designTypesResponse,
                designItemsResponse,
            ] = await Promise.all([

                api.get('/sales'),

                api.get('/customers'),

                api.get('/designs'),

                api.get('/design-items'),

            ])

            setSales(
                salesResponse.data.data
            )

            setCustomers(
                customersResponse.data.data
            )

            setDesignTypes(
                designTypesResponse.data.data
            )

            setDesignItems(
                designItemsResponse.data.data
            )

        } catch (error) {

            console.error(error)

        } finally {

            setLoading(false)

        }
    }


    useEffect(() => {

        fetchData()

    }, [])


    // ------------------------------------------------
    // Open Modal
    // ------------------------------------------------

    const openCreateModal = () => {

        setEditingSale(null)

        setDesignStocks({})

        setForm({

            customer_id: '',

            sale_date: new Date()
                .toISOString()
                .slice(0, 10),

            paid_amount: '',

            notes: '',

            items: [],

        })

        setShowModal(true)

    }


    const closeModal = () => {

        setShowModal(false)

        setEditingSale(null)

    }


    const openInvoice = (
        sale,
        shouldAutoPrint = false
    ) => {

        setInvoiceSale(sale)

        setAutoPrint(shouldAutoPrint)

    }


    const openEditModal = (sale) => {

        setEditingSale(sale)

        setDesignStocks({})

        setForm({

            customer_id:
                sale.customer_id ?? '',

            sale_date:
                formatDate(sale.sale_date),

            paid_amount:
                sale.paid_amount ?? '',

            notes:
                sale.notes || '',

            items:
                (sale.items || []).map(item => ({

                    design_id:
                        item.design_item?.design_type_id ||
                        '',

                    design_item_id:
                        item.design_item_id || '',

                    selling_price:
                        item.selling_price ?? '',

                    colors:
                        (item.colors || []).map(color => ({

                            color_id:
                                color.color_id,

                            quantity:
                                color.quantity,

                        })),

                })),

        })

        const designItemIds = [
            ...new Set(
                (sale.items || [])
                    .map(item => item.design_item_id)
                    .filter(Boolean)
            ),
        ]

        designItemIds.forEach(designItemId =>
            fetchDesignStock(designItemId)
        )

        setShowModal(true)

    }


    const handleDelete = async (sale) => {

        const confirmed = window.confirm(
            `Are you sure you want to delete sale ${sale.invoice_number}?`
        )

        if (!confirmed) {
            return
        }

        try {

            const response = await api.delete(
                `/sales/${sale.id}`
            )

            fetchData()

            showSuccess(
                response.data?.message ||
                    'Sale deleted successfully.',
                'Sale Deleted'
            )

        } catch (error) {

            console.error(error)

            showError(
                error.response?.data?.message ||
                    'Failed to delete sale.',
                'Delete Failed'
            )

        }

    }


    // ------------------------------------------------
    // Items
    // ------------------------------------------------

    const addItem = () => {

        setForm(previous => ({

            ...previous,

            items: [

                ...previous.items,

                {

                    design_id: '',

                    design_item_id: '',

                    selling_price: '',

                    colors: [],

                },

            ],

        }))

    }


    const removeItem = (itemIndex) => {

        setForm(previous => ({

            ...previous,

            items: previous.items.filter(
                (_, index) =>
                    index !== itemIndex
            ),

        }))

    }


    const updateItem = (
        itemIndex,
        field,
        value
    ) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

            items[itemIndex] = {

                ...items[itemIndex],

                [field]: value,

            }

            return {

                ...previous,

                items,

            }

        })

    }


    const handleDesignTypeChange = (
        itemIndex,
        value
    ) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

            items[itemIndex] = {

                ...items[itemIndex],

                design_id: value,

                design_item_id: '',

                colors: [],

            }

            return {

                ...previous,

                items,

            }

        })

    }


    const fetchDesignStock = async (designItemId) => {

        if (!designItemId) {
            return
        }

        try {

            const response = await api.get(
                `/reports/stock/design/${designItemId}`
            )

            setDesignStocks(previous => ({

                ...previous,

                [designItemId]: response.data.data,

            }))

        } catch (error) {

            console.error(error)

        }

    }


    const handleDesignItemChange = (
        itemIndex,
        value
    ) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

            const currentItem = items[itemIndex]

            if (
                String(currentItem.design_item_id) ===
                String(value)
            ) {
                return previous
            }

            items[itemIndex] = {

                ...currentItem,

                design_item_id: value,

                colors: [],

            }

            return {

                ...previous,

                items,

            }

        })

        fetchDesignStock(value)

    }


    const getCostPrices = (stock) => {

        const prices = (stock?.batches || [])
            .map(batch => batch.cost_price)
            .filter(
                (price, index, all) =>
                    price &&
                    all.indexOf(price) === index
            )

        return prices.length ? prices.join(', ') : '-'

    }


    const getAvailableColors = (stock) => {

        const values = (stock?.colors || [])
            .filter(color =>
                Number(color.remaining_quantity) > 0
            )
            .map(color =>
                `${color.color_name} ${color.remaining_quantity}`
            )

        return values.length ? values.join(', ') : '-'

    }


    const getColorOptionsForItem = (item) => {

        const stockColors =
            designStocks[item.design_item_id]?.colors ||
            []

        return stockColors
            .filter(color =>
                Number(color.remaining_quantity) > 0
            )
            .map(color => ({

                id: color.color_id,

                name: color.color_name,

                remaining_quantity:
                    color.remaining_quantity,

            }))

    }


    // ------------------------------------------------
    // Colors
    // ------------------------------------------------

    const addColor = (itemIndex) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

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


    const removeColor = (
        itemIndex,
        colorIndex
    ) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

            items[itemIndex] = {

                ...items[itemIndex],

                colors:
                    items[itemIndex].colors.filter(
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


    const updateColor = (
        itemIndex,
        colorIndex,
        field,
        value
    ) => {

        setForm(previous => {

            const items = [
                ...previous.items
            ]

            const colors = [
                ...items[itemIndex].colors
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


    // ------------------------------------------------
    // Calculations
    // ------------------------------------------------

    const getItemQuantity = (item) => {

        return item.colors.reduce(

            (total, color) =>

                total +
                Number(
                    color.quantity || 0
                ),

            0

        )

    }


    const getItemTotal = (item) => {

        return (

            getItemQuantity(item) *

            Number(
                item.selling_price || 0
            )

        )

    }


    const getGrandTotal = () => {

        return form.items.reduce(

            (total, item) =>

                total +
                getItemTotal(item),

            0

        )

    }


    const getDueAmount = () => {

        return Math.max(

            getGrandTotal() -
            Number(
                form.paid_amount || 0
            ),

            0

        )

    }


    // ------------------------------------------------
    // Submit
    // ------------------------------------------------

    const handleSubmit = async (e) => {

        e.preventDefault()

        const isEditing = Boolean(editingSale)

        try {

            const totalAmount =
                getGrandTotal()

            const paidAmount =
                Number(
                    form.paid_amount || 0
                )

            const dueAmount =
                Math.max(
                    totalAmount -
                    paidAmount,
                    0
                )


            const payload = {

                customer_id:
                    form.customer_id
                        ? Number(
                            form.customer_id
                        )
                        : null,

                sale_date:
                    form.sale_date,

                total_amount:
                    totalAmount,

                paid_amount:
                    paidAmount,

                due_amount:
                    dueAmount,

                notes:
                    form.notes,

                items:
                    form.items.map(item => ({

                        design_id:
                            Number(
                                item.design_id
                            ),

                        design_item_id:
                            Number(
                                item.design_item_id
                            ),

                        quantity:
                            getItemQuantity(
                                item
                            ),

                        selling_price:
                            Number(
                                item.selling_price
                            ),

                        total_amount:
                            getItemTotal(
                                item
                            ),

                        colors:
                            item.colors.map(
                                color => ({

                                    color_id:
                                        Number(
                                            color.color_id
                                        ),

                                    quantity:
                                        Number(
                                            color.quantity
                                        ),

                                })
                            ),

                    })),

            }


            const response = isEditing
                ? await api.put(
                    `/sales/${editingSale.id}`,
                    payload
                )
                : await api.post(
                    '/sales',
                    payload
                )

            closeModal()

            fetchData()

            /*
             * When a new sale is saved, ask whether the bill
             * should be printed for the customer.
             */

            if (!isEditing && response.data?.data) {

                setBillPrompt(response.data.data)

            } else {

                showSuccess(
                    response.data?.message ||
                        'Sale updated successfully.',
                    'Sale Updated'
                )

            }

        } catch (error) {
            console.error(error)

            showError(
                error.response?.data?.message ||
                    (isEditing
                        ? 'Failed to update sale.'
                        : 'Failed to create sale.'),
                'Save Failed'
            )
        }
    }


    // ------------------------------------------------
    // Search
    // ------------------------------------------------

    const getSaleValues = (sale, getValue) => {

        const values = (sale.items || []).map(item => {

            const value = getValue(item)

            return value === '' ||
                value === null ||
                value === undefined
                ? '-'
                : String(value)

        })

        return values.length ? values.join(', ') : '-'

    }


    const filteredSales =
        sales.filter(sale => {

            const searchValue =
                search.toLowerCase()

            return (

                sale.invoice_number
                    ?.toLowerCase()
                    .includes(searchValue)

                ||

                sale.customer?.name
                    ?.toLowerCase()
                    .includes(searchValue)

            )

        })


    // ------------------------------------------------
    // Render
    // ------------------------------------------------

    return (

        <div className="space-y-6">


            {/* Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>

                    <h2 className="text-2xl font-bold text-slate-800">

                        Sales

                    </h2>

                    <p className="text-sm text-slate-500 mt-1">

                        Manage customer sales

                    </p>

                </div>


                {can('sales.create') && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >

                        <Plus size={18} />

                        New Sale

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
                        value={search}
                        onChange={e =>
                            setSearch(
                                e.target.value
                            )
                        }
                        placeholder="Search invoice or customer..."
                        className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none"
                    />

                </div>

            </div>


            {/* Sales Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                {loading ? (

                    <div className="p-8 text-center text-slate-500">

                        Loading sales...

                    </div>

                ) : filteredSales.length === 0 ? (

                    <div className="p-8 text-center text-slate-500">

                        No sales found.

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full">

                            <thead className="bg-slate-50 border-b">

                                <tr>

                                    <th className="text-left px-6 py-4">
                                        Bill Number
                                    </th>

                                    <th className="text-left px-6 py-4">
                                        Customer
                                    </th>

                                    <th className="text-left px-6 py-4">
                                        Designs Type
                                    </th>

                                    <th className="text-left px-6 py-4">
                                        Designs
                                    </th>

                                    <th className="text-left px-6 py-4">
                                        Date
                                    </th>

                                    <th className="text-right px-6 py-4">
                                        Total
                                    </th>

                                    <th className="text-right px-6 py-4">
                                        Paid
                                    </th>

                                    <th className="text-right px-6 py-4">
                                        Due
                                    </th>

                                    <th className="text-right px-6 py-4">
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredSales.map(
                                    sale => (

                                        <tr
                                            key={sale.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 font-medium">
                                                {sale.invoice_number}
                                            </td>

                                            <td className="px-6 py-4">
                                                {
                                                    sale.customer?.name ||
                                                    'General Customer'
                                                }
                                            </td>

                                            <td className="px-6 py-4">
                                                {getSaleValues(
                                                    sale,
                                                    item =>
                                                        item.design_item
                                                            ?.design_type
                                                            ?.name
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                {getSaleValues(
                                                    sale,
                                                    item =>
                                                        item.design_item
                                                            ?.name
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                {formatDate(sale.sale_date)}
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                {sale.total_amount}
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                {sale.paid_amount}
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                {sale.due_amount}
                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex justify-end gap-1">

                                                    <button
                                                        onClick={() =>
                                                            openInvoice(
                                                                sale
                                                            )
                                                        }
                                                        title="Print Bill"
                                                        className="p-2 hover:bg-slate-100 rounded-lg"
                                                    >

                                                        <Printer size={17} />

                                                    </button>

                                                    <button
                                                        onClick={() => {

                                                            setSelectedSale(
                                                                sale
                                                            )

                                                            setShowDetails(
                                                                true
                                                            )

                                                        }}
                                                        title="View Sale"
                                                        className="p-2 hover:bg-slate-100 rounded-lg"
                                                    >

                                                        <Eye size={17} />

                                                    </button>

                                                    {can('sales.update') && (
                                                        <button
                                                            onClick={() =>
                                                                openEditModal(
                                                                    sale
                                                                )
                                                            }
                                                            title="Edit Sale"
                                                            className="p-2 hover:bg-slate-100 rounded-lg"
                                                        >

                                                            <Pencil size={17} />

                                                        </button>
                                                    )}

                                                    {can('sales.delete') && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    sale
                                                                )
                                                            }
                                                            title="Delete Sale"
                                                            className="p-2 hover:bg-red-50 text-red-500 rounded-lg"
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


            {/* Create / Edit Sale Modal */}

            {showModal && (

                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={closeModal}
                    />


                    <div className="relative bg-white w-full max-w-5xl rounded-xl shadow-xl max-h-[92vh] overflow-y-auto">


                        {/* Modal Header */}

                        <div className="flex items-center justify-between px-6 py-4 border-b">

                            <div>

                                <h3 className="text-lg font-semibold">

                                    {editingSale
                                        ? 'Edit Sale'
                                        : 'New Sale'}

                                </h3>

                                <p className="text-xs text-slate-500">

                                    {editingSale
                                        ? editingSale.invoice_number
                                        : 'Create customer sale'}

                                </p>

                            </div>


                            <button
                                onClick={closeModal}
                                className="text-slate-400"
                            >

                                <X size={21} />

                            </button>

                        </div>


                        <form
                            onSubmit={handleSubmit}
                            className="p-6 space-y-6"
                        >


                            {/* Sale Information */}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                                <div>

                                    <label className="block text-sm font-medium mb-1">

                                        Customer

                                    </label>

                                    <select
                                        value={
                                            form.customer_id
                                        }
                                        onChange={e =>
                                            setForm({

                                                ...form,

                                                customer_id:
                                                    e.target.value,

                                            })
                                        }
                                        className="w-full border rounded-lg px-3 py-2.5 bg-white"
                                    >

                                        <option value="">

                                            General Customer

                                        </option>


                                        {customers.map(
                                            customer => (

                                                <option
                                                    key={
                                                        customer.id
                                                    }
                                                    value={
                                                        customer.id
                                                    }
                                                >

                                                    {
                                                        customer.name
                                                    }

                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                <div>

                                    <label className="block text-sm font-medium mb-1">

                                        Sale Date

                                    </label>

                                    <input
                                        type="date"
                                        value={
                                            form.sale_date
                                        }
                                        onChange={e =>
                                            setForm({

                                                ...form,

                                                sale_date:
                                                    e.target.value,

                                            })
                                        }
                                        required
                                        className="w-full border rounded-lg px-3 py-2.5"
                                    />

                                </div>

                            </div>


                            {/* Products */}

                            <div className="space-y-4">


                                <div className="flex items-center justify-between">

                                    <h4 className="font-semibold">

                                        Products

                                    </h4>


                                    <button
                                        type="button"
                                        onClick={addItem}
                                        className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg"
                                    >

                                        <Plus size={16} />

                                        Add Designs

                                    </button>

                                </div>


                                {form.items.length === 0 && (

                                    <div className="border border-dashed rounded-lg p-8 text-center text-slate-400">

                                        Add a Designs to this sale.

                                    </div>

                                )}


                                {form.items.map(
                                    (item, itemIndex) => (

                                        <div
                                            key={
                                                itemIndex
                                            }
                                            className="border rounded-xl p-4 space-y-4"
                                        >


                                            <div className="flex justify-between items-center">

                                                <h5 className="font-medium">

                                                    Designs #
                                                    {itemIndex + 1}

                                                </h5>


                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(
                                                            itemIndex
                                                        )
                                                    }
                                                    className="text-red-500"
                                                >

                                                    <Trash2 size={17} />

                                                </button>

                                            </div>


                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


                                                {/* Design Type */}

                                                <div>

                                                    <label className="block text-sm font-medium mb-1">

                                                        Designs Type

                                                    </label>

                                                    <select
                                                        value={
                                                            item.design_id
                                                        }
                                                        onChange={e =>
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


                                                        {designTypes.map(
                                                            designType => (

                                                                <option
                                                                    key={
                                                                        designType.id
                                                                    }
                                                                    value={
                                                                        designType.id
                                                                    }
                                                                >

                                                                    {
                                                                        designType.name
                                                                    }

                                                                </option>

                                                            )
                                                        )}

                                                    </select>

                                                </div>


                                                {/* Design */}

                                                <div>

                                                    <label className="block text-sm font-medium mb-1">

                                                        Designs

                                                    </label>

                                                    <select
                                                        value={
                                                            item.design_item_id
                                                        }
                                                        onChange={e =>
                                                            handleDesignItemChange(
                                                                itemIndex,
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
                                                                designItem =>
                                                                    Number(
                                                                        designItem.design_type_id
                                                                    ) ===
                                                                    Number(
                                                                        item.design_id
                                                                    )
                                                            )
                                                            .map(
                                                                designItem => (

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


                                                {/* Price */}

                                                <div>

                                                    <label className="block text-sm font-medium mb-1">

                                                        Selling Price

                                                    </label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            item.selling_price
                                                        }
                                                        onChange={e =>
                                                            updateItem(
                                                                itemIndex,
                                                                'selling_price',
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                        placeholder="1000"
                                                        className="w-full border rounded-lg px-3 py-2.5"
                                                    />

                                                </div>

                                            </div>


                                            {item.design_item_id && (

                                                <div className="text-xs text-slate-600 bg-slate-50 border rounded-lg px-3 py-2">

                                                    Cost Price:{' '}

                                                    <span className="font-medium text-slate-800">

                                                        {designStocks[
                                                            item.design_item_id
                                                        ]
                                                            ? getCostPrices(
                                                                designStocks[
                                                                    item.design_item_id
                                                                ]
                                                            )
                                                            : 'Loading...'}

                                                    </span>

                                                    <span className="mx-2 text-slate-300">
                                                        |
                                                    </span>

                                                    Available Colors:{' '}

                                                    <span className="font-medium text-slate-800">

                                                        {designStocks[
                                                            item.design_item_id
                                                        ]
                                                            ? getAvailableColors(
                                                                designStocks[
                                                                    item.design_item_id
                                                                ]
                                                            )
                                                            : 'Loading...'}

                                                    </span>

                                                </div>

                                            )}


                                            {/* Colors */}

                                            <div>

                                                <div className="flex items-center justify-between mb-2">

                                                    <label className="text-sm font-medium">

                                                        Colors & Quantities

                                                    </label>


                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addColor(
                                                                itemIndex
                                                            )
                                                        }
                                                        disabled={
                                                            !item.design_item_id ||
                                                            getColorOptionsForItem(
                                                                item
                                                            ).length === 0
                                                        }
                                                        className="text-sm hover:underline disabled:text-slate-400 disabled:cursor-not-allowed"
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
                                                                    onChange={e =>
                                                                        updateColor(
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


                                                                    {getColorOptionsForItem(
                                                                        item
                                                                    )
                                                                        .filter(
                                                                            colorOption =>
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
                                                                                            colorOption.id
                                                                                )
                                                                        )
                                                                        .map(
                                                                            colorOption => (

                                                                                <option
                                                                                    key={
                                                                                        colorOption.id
                                                                                    }
                                                                                    value={
                                                                                        colorOption.id
                                                                                    }
                                                                                >

                                                                                    {
                                                                                        `${colorOption.name} (${colorOption.remaining_quantity})`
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
                                                                    onChange={e =>
                                                                        updateColor(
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
                                                                        removeColor(
                                                                            itemIndex,
                                                                            colorIndex
                                                                        )
                                                                    }
                                                                    className="p-2.5 text-red-500"
                                                                >

                                                                    <Trash2 size={17} />

                                                                </button>

                                                            </div>

                                                        )
                                                    )}

                                                </div>

                                            </div>


                                            {/* Item Total */}

                                            <div className="flex justify-between border-t pt-3">

                                                <span className="text-sm text-slate-500">

                                                    Quantity:
                                                    {' '}
                                                    {getItemQuantity(
                                                        item
                                                    )}

                                                </span>


                                                <span className="font-semibold">

                                                    Total:
                                                    {' '}
                                                    {getItemTotal(
                                                        item
                                                    ).toLocaleString()}

                                                    {' '}
                                                    AFN

                                                </span>

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>


                            {/* Payment */}

                            <div className="border-t pt-5">

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


                                    <div>

                                        <p className="text-sm text-slate-500">

                                            Grand Total

                                        </p>

                                        <p className="text-xl font-bold">

                                            {getGrandTotal().toLocaleString()}
                                            {' '}
                                            AFN

                                        </p>

                                    </div>


                                    <div>

                                        <label className="block text-sm font-medium mb-1">

                                            Paid Amount

                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={
                                                form.paid_amount
                                            }
                                            onChange={e =>
                                                setForm({

                                                    ...form,

                                                    paid_amount:
                                                        e.target.value,

                                                })
                                            }
                                            className="w-full border rounded-lg px-3 py-2.5"
                                            placeholder="0"
                                        />

                                    </div>


                                    <div>

                                        <p className="text-sm text-slate-500">

                                            Due Amount

                                        </p>

                                        <p className="text-xl font-bold text-red-600">

                                            {getDueAmount().toLocaleString()}
                                            {' '}
                                            AFN

                                        </p>

                                    </div>

                                </div>

                            </div>


                            {/* Notes */}

                            <div>

                                <label className="block text-sm font-medium mb-1">

                                    Notes

                                </label>

                                <textarea
                                    rows="3"
                                    value={
                                        form.notes
                                    }
                                    onChange={e =>
                                        setForm({

                                            ...form,

                                            notes:
                                                e.target.value,

                                        })
                                    }
                                    className="w-full border rounded-lg px-3 py-2.5"
                                />

                            </div>


                            {/* Buttons */}

                            <div className="flex justify-end gap-3 border-t pt-4">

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

                                    {editingSale
                                        ? 'Update Sale'
                                        : 'Save Sale'}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* Print Bill Prompt */}

            {billPrompt && (

                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() =>
                            setBillPrompt(null)
                        }
                    />


                    <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

                        <div className="flex items-start gap-4">

                            <div className="rounded-full bg-emerald-50 p-3 text-emerald-600">
                                <Printer size={22} />
                            </div>


                            <div>
                                <h3 className="text-lg font-semibold text-slate-800">
                                    Sale Saved Successfully
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Bill{' '}
                                    <span className="font-semibold text-slate-700">
                                        {billPrompt.invoice_number}
                                    </span>{' '}
                                    was saved. Do you want to print
                                    the bill for the customer?
                                </p>
                            </div>

                        </div>


                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                type="button"
                                onClick={() =>
                                    setBillPrompt(null)
                                }
                                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                No, Don't Print
                            </button>


                            <button
                                type="button"
                                onClick={() => {
                                    const saleToPrint =
                                        billPrompt

                                    setBillPrompt(null)

                                    openInvoice(
                                        saleToPrint,
                                        true
                                    )
                                }}
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                <Printer size={16} />

                                Yes, Print Bill
                            </button>

                        </div>

                    </div>

                </div>

            )}


            {/* Details */}

            {showDetails &&
                selectedSale && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                        <div
                            className="absolute inset-0 bg-black/40"
                            onClick={() =>
                                setShowDetails(
                                    false
                                )
                            }
                        />


                        <div className="relative bg-white w-full max-w-4xl rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">


                            <div className="flex items-center justify-between px-6 py-4 border-b">

                                <div>

                                    <h3 className="text-lg font-semibold">

                                        Sale Details

                                    </h3>

                                    <p className="text-sm text-slate-500">

                                        {
                                            selectedSale.invoice_number
                                        }

                                    </p>

                                </div>


                                <button
                                    onClick={() =>
                                        setShowDetails(
                                            false
                                        )
                                    }
                                >

                                    <X size={21} />

                                </button>

                            </div>


                            <div className="p-6 space-y-5">


                                <div className="flex justify-end no-print">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openInvoice(
                                                selectedSale,
                                                true
                                            )
                                        }
                                        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                                    >
                                        <Printer size={16} />

                                        Print Bill
                                    </button>

                                </div>


                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                                    <div>

                                        <p className="text-xs text-slate-400">
                                            Customer
                                        </p>

                                        <p className="font-medium">
                                            {
                                                selectedSale.customer?.name ||
                                                'General Customer'
                                            }
                                        </p>

                                    </div>


                                    <div>

                                        <p className="text-xs text-slate-400">
                                            Total
                                        </p>

                                        <p className="font-medium">
                                            {
                                                selectedSale.total_amount
                                            }
                                            {' '}
                                            AFN
                                        </p>

                                    </div>


                                    <div>

                                        <p className="text-xs text-slate-400">
                                            Paid
                                        </p>

                                        <p className="font-medium">
                                            {
                                                selectedSale.paid_amount
                                            }
                                            {' '}
                                            AFN
                                        </p>

                                    </div>


                                    <div>

                                        <p className="text-xs text-slate-400">
                                            Due
                                        </p>

                                        <p className="font-medium text-red-600">
                                            {
                                                selectedSale.due_amount
                                            }
                                            {' '}
                                            AFN
                                        </p>

                                    </div>

                                </div>


                                <div className="border rounded-lg overflow-hidden">

                                    <table className="w-full">

                                        <thead className="bg-slate-50">

                                            <tr>

                                                <th className="text-left px-4 py-3">
                                                    Designs Type
                                                </th>

                                                <th className="text-left px-4 py-3">
                                                    Designs
                                                </th>

                                                <th className="text-left px-4 py-3">
                                                    Quantity
                                                </th>

                                                <th className="text-left px-4 py-3">
                                                    Price
                                                </th>

                                                <th className="text-right px-4 py-3">
                                                    Total
                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {selectedSale.items?.map(
                                                item => (

                                                    <tr
                                                        key={
                                                            item.id
                                                        }
                                                        className="border-t"
                                                    >

                                                        <td className="px-4 py-3">
                                                            {
                                                                item.design_item
                                                                    ?.design_type
                                                                    ?.name ||
                                                                '-'
                                                            }
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            {
                                                                item.design_item?.name ||
                                                                '-'
                                                            }
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            {
                                                                item.quantity
                                                            }
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            {
                                                                item.selling_price
                                                            }
                                                        </td>

                                                        <td className="px-4 py-3 text-right">
                                                            {
                                                                item.total_amount
                                                            }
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


            {/* Printable Bill */}

            {invoiceSale && (

                <SaleInvoice
                    sale={invoiceSale}
                    autoPrint={autoPrint}
                    onClose={() => {
                        setInvoiceSale(null)
                        setAutoPrint(false)
                    }}
                />

            )}

        </div>

    )

}