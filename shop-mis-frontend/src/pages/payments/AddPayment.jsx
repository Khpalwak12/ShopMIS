import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'
import useNotice from '../../hooks/useNotice'

export default function AddPayment({
    paymentId = null,
    onClose = null,
    onSaved = null,
}) {
    const navigate = useNavigate()
    const params = useParams()
    const id = paymentId ?? params.id
    const isEditing = Boolean(id)
    const isEmbedded = Boolean(onClose)
    const { showSuccess, showError } = useNotice()

    const [customers, setCustomers] = useState([])
    const [sales, setSales] = useState([])
    const [payment, setPayment] = useState(null)

    const [formData, setFormData] = useState({
        customer_id: '',
        sale_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        notes: '',
    })

    const [loading, setLoading] = useState(false)
    const [loadingCustomers, setLoadingCustomers] = useState(true)
    const [loadingSales, setLoadingSales] = useState(false)
    const [error, setError] = useState('')

    const fetchCustomers = useCallback(
        async (currentPayment = null) => {
            try {
                setLoadingCustomers(true)

                const response = await api.get('/customers')

                const data = response.data?.data

                const customersWithDue = Array.isArray(data)
                    ? data.filter((customer) => {

                        const hasDue =
                            Number(
                                customer.sales_sum_due_amount
                            ) > 0

                        const isCurrentCustomer =
                            currentPayment &&
                            Number(customer.id) ===
                                Number(
                                    currentPayment.customer_id
                                )

                        return hasDue || isCurrentCustomer
                    })
                    : []

                setCustomers(customersWithDue)
            } catch (error) {
                console.error('Customers API Error:', error)
                setCustomers([])
                setError('Failed to load customers.')
            } finally {
                setLoadingCustomers(false)
            }
        },
        []
    )

    const fetchCustomerSales = useCallback(
        async (customerId, currentPayment = null) => {
            if (!customerId) {
                setSales([])
                return
            }

            try {
                setLoadingSales(true)
                setSales([])

                const response = await api.get(
                    `/sales?customer_id=${customerId}`
                )

                const data = response.data?.data

                const unpaidSales = Array.isArray(data)
                    ? data.filter((sale) => {

                        if (
                            Number(sale.customer_id) !==
                            Number(customerId)
                        ) {
                            return false
                        }

                        const hasDue =
                            Number(sale.due_amount) > 0

                        const isCurrentSale =
                            currentPayment &&
                            Number(sale.id) ===
                                Number(
                                    currentPayment.sale_id
                                )

                        return hasDue || isCurrentSale
                    })
                    : []

                setSales(unpaidSales)
            } catch (error) {
                console.error('Sales API Error:', error)
                setSales([])
            } finally {
                setLoadingSales(false)
            }
        },
        []
    )

    const fetchPayment = useCallback(async () => {
        try {
            setLoadingCustomers(true)

            const response = await api.get(`/payments/${id}`)

            const data = response.data?.data

            if (!data) {
                throw new Error('Payment not found.')
            }

            setPayment(data)

            setFormData({
                customer_id: data.customer_id
                    ? String(data.customer_id)
                    : '',
                sale_id: data.sale_id
                    ? String(data.sale_id)
                    : '',
                amount: data.amount ?? '',
                payment_date: data.payment_date
                    ? String(data.payment_date).slice(0, 10)
                    : new Date().toISOString().split('T')[0],
                notes: data.notes || '',
            })

            await Promise.all([
                fetchCustomers(data),
                data.customer_id
                    ? fetchCustomerSales(
                        data.customer_id,
                        data
                    )
                    : Promise.resolve(),
            ])
        } catch (error) {
            console.error('Payment API Error:', error)

            setError(
                error.response?.data?.message ||
                    error.message ||
                    'Failed to load payment.'
            )
        } finally {
            setLoadingCustomers(false)
        }
    }, [id, fetchCustomers, fetchCustomerSales])

    useEffect(() => {
        if (!isEditing) {
            fetchCustomers()
            return
        }

        fetchPayment()
    }, [isEditing, fetchCustomers, fetchPayment])

    const getAvailableDue = (sale) => {
        if (!sale) {
            return 0
        }

        const currentDue = Number(sale.due_amount)

        /*
         * When editing, the current payment is already
         * deducted from the sale due amount, so add it
         * back to get the editable limit.
         */
        if (
            isEditing &&
            payment &&
            Number(payment.sale_id) === Number(sale.id)
        ) {
            return currentDue + Number(payment.amount)
        }

        return currentDue
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        if (name === 'customer_id') {
            setFormData((prev) => ({
                ...prev,
                customer_id: value,
                sale_id: '',
                amount: '',
            }))

            fetchCustomerSales(value)
        }

        if (name === 'sale_id') {
            const selectedSale = sales.find(
                (sale) => String(sale.id) === String(value)
            )

            setFormData((prev) => ({
                ...prev,
                sale_id: value,
                amount: selectedSale
                    ? getAvailableDue(selectedSale)
                    : '',
            }))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        if (!formData.customer_id) {
            setError('Please select a customer.')
            return
        }

        if (!formData.sale_id) {
            setError('Please select a bill number.')
            return
        }

        if (!formData.amount || Number(formData.amount) <= 0) {
            setError('Please enter a valid payment amount.')
            return
        }

        const selectedSale = sales.find(
            (sale) => String(sale.id) === String(formData.sale_id)
        )

        if (
            selectedSale &&
            Number(formData.amount) > getAvailableDue(selectedSale)
        ) {
            setError(
                `Payment cannot be greater than the remaining due amount (${Number(
                    getAvailableDue(selectedSale)
                ).toLocaleString()} AFN).`
            )
            return
        }

        try {
            setLoading(true)

            const payload = {
                customer_id: Number(formData.customer_id),
                sale_id: Number(formData.sale_id),
                amount: Number(formData.amount),
                payment_date: formData.payment_date,
                notes: formData.notes || null,
            }

            const response = isEditing
                ? await api.put(`/payments/${id}`, payload)
                : await api.post('/payments', payload)

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Payment updated successfully.'
                        : 'Payment recorded successfully.'),
                isEditing ? 'Payment Updated' : 'Payment Recorded'
            )

            if (onSaved) {
                onSaved()
            } else {
                navigate('/payments')
            }
        } catch (error) {
            console.error('Payment Save Error:', error)

            const message =
                error.response?.data?.message ||
                'Failed to save payment.'

            setError(message)
            showError(
                message,
                isEditing ? 'Update Failed' : 'Save Failed'
            )
        } finally {
            setLoading(false)
        }
    }

    const selectedSale = sales.find(
        (sale) => String(sale.id) === String(formData.sale_id)
    )

    return (
        <div className={isEmbedded ? '' : 'max-w-3xl space-y-6'}>

            {/* Header */}

            {!isEmbedded && (
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        {isEditing ? 'Edit Payment' : 'Add Payment'}
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        {isEditing
                            ? 'Update a payment against a customer bill'
                            : 'Record a payment against a customer bill'}
                    </p>
                </div>
            )}


            {/* Form */}

            <form
                onSubmit={handleSubmit}
                className={
                    isEmbedded
                        ? 'p-6'
                        : 'rounded-xl border bg-white p-6 shadow-sm'
                }
            >

                {error && (
                    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Customer */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Customer
                        </label>

                        <select
                            name="customer_id"
                            value={formData.customer_id}
                            onChange={handleChange}
                            disabled={loadingCustomers}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >

                            <option value="">
                                {loadingCustomers
                                    ? 'Loading customers...'
                                    : 'Select Customer'}
                            </option>

                            {customers.map((customer) => (
                                <option
                                    key={customer.id}
                                    value={customer.id}
                                >
                                    {customer.name}
                                    {customer.address
                                        ? ` - ${customer.address}`
                                        : ''}
                                </option>
                            ))}

                        </select>

                    </div>


                    {/* Bill Number */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Bill Number
                        </label>

                        <select
                            name="sale_id"
                            value={formData.sale_id}
                            onChange={handleChange}
                            disabled={
                                !formData.customer_id ||
                                loadingSales
                            }
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >

                            <option value="">
                                {!formData.customer_id
                                    ? 'Select customer first'
                                    : loadingSales
                                        ? 'Loading bills...'
                                        : sales.length === 0
                                            ? 'No unpaid bills'
                                            : 'Select Bill'}
                            </option>

                            {sales.map((sale) => (
                                <option
                                    key={sale.id}
                                    value={sale.id}
                                >
                                    {sale.invoice_number || `Bill #${sale.id}`}
                                    {' — Due: '}
                                    {Number(
                                        sale.due_amount
                                    ).toLocaleString()} AFN
                                </option>
                            ))}

                        </select>

                    </div>


                    {/* Due Amount */}

                    {selectedSale && (
                        <div className="md:col-span-2 rounded-lg bg-slate-50 p-4">

                            <div className="flex items-center justify-between">

                                <span className="text-sm text-slate-500">
                                    Remaining Due
                                </span>

                                <span className="text-lg font-bold text-red-600">
                                    {Number(
                                        getAvailableDue(selectedSale)
                                    ).toLocaleString()} AFN
                                </span>

                            </div>

                        </div>
                    )}


                    {/* Amount */}

                    <div>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Payment Amount
                        </label>

                        <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            min="0.01"
                            step="0.01"
                            placeholder="Enter amount"
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>


                    {/* Payment Date */}

                    <div>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Payment Date
                        </label>

                        <input
                            type="date"
                            name="payment_date"
                            value={formData.payment_date}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>


                    {/* Notes */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Notes
                        </label>

                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Optional notes..."
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>

                </div>


                {/* Buttons */}

                <div className="mt-6 flex justify-end gap-3 border-t pt-5">

                    <button
                        type="button"
                        onClick={() =>
                            onClose
                                ? onClose()
                                : navigate('/payments')
                        }
                        disabled={loading}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading
                            ? 'Saving...'
                            : isEditing
                                ? 'Update Payment'
                                : 'Save Payment'}
                    </button>

                </div>

            </form>

        </div>
    )
}