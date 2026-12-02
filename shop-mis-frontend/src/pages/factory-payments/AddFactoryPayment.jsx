import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import useNotice from '../../hooks/useNotice'

export default function AddFactoryPayment({
    payment = null,
    factories = [],
    loadingFactories = false,
    onClose = null,
    onSaved = null,
}) {
    const navigate = useNavigate()
    const isEditing = Boolean(payment)
    const isEmbedded = Boolean(onClose)
    const { showSuccess, showError } = useNotice()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [formData, setFormData] = useState({
        factory_id: payment?.factory_id || '',
        amount: payment?.amount ?? '',
        payment_date: payment?.payment_date
            ? String(payment.payment_date).slice(0, 10)
            : new Date().toISOString().split('T')[0],
        notes: payment?.notes || '',
    })

    const getFactoryDue = (factory) => {
        if (!factory) {
            return 0
        }

        let due = Number(factory.total_due || 0)

        /*
         * When editing, the current payment is already
         * deducted from the factory due amount, so add it
         * back to get the editable limit.
         */
        if (
            isEditing &&
            payment &&
            Number(payment.factory_id) === Number(factory.id)
        ) {
            due += Number(payment.amount)
        }

        return Math.round(due * 100) / 100
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        if (name === 'factory_id') {
            const factory = factories.find(
                (item) => String(item.id) === String(value)
            )

            setFormData((prev) => ({
                ...prev,
                factory_id: value,
                amount: factory
                    ? String(getFactoryDue(factory))
                    : '',
            }))

            return
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        if (!formData.factory_id) {
            setError('Please select a factory.')
            return
        }

        if (!formData.amount || Number(formData.amount) <= 0) {
            setError('Please enter a valid payment amount.')
            return
        }

        const selectedFactory = factories.find(
            (factory) =>
                String(factory.id) === String(formData.factory_id)
        )

        if (
            selectedFactory &&
            Number(formData.amount) > getFactoryDue(selectedFactory)
        ) {
            setError(
                `Payment cannot be greater than the factory remaining due amount (${Number(
                    getFactoryDue(selectedFactory)
                ).toLocaleString()} AFN).`
            )
            return
        }

        try {
            setLoading(true)

            const payload = {
                factory_id: Number(formData.factory_id),
                amount: Number(formData.amount),
                payment_date: formData.payment_date,
                notes: formData.notes || null,
            }

            const response = isEditing
                ? await api.put(
                      `/factory-payments/${payment.id}`,
                      payload
                  )
                : await api.post('/factory-payments', payload)

            showSuccess(
                response.data?.message ||
                    (isEditing
                        ? 'Factory payment updated successfully.'
                        : 'Factory payment recorded successfully.'),
                isEditing
                    ? 'Payment Updated'
                    : 'Payment Recorded'
            )

            if (onSaved) {
                onSaved()
            } else {
                navigate('/factory-payments')
            }
        } catch (error) {
            console.error('Factory Payment Save Error:', error)

            const message =
                error.response?.data?.message ||
                'Failed to save factory payment.'

            setError(message)
            showError(
                message,
                isEditing ? 'Update Failed' : 'Save Failed'
            )
        } finally {
            setLoading(false)
        }
    }

    const selectedFactory = factories.find(
        (factory) =>
            String(factory.id) === String(formData.factory_id)
    )

    return (
        <div className={isEmbedded ? '' : 'max-w-3xl space-y-6'}>

            {!isEmbedded && (
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        {isEditing
                            ? 'Edit Factory Payment'
                            : 'Add Factory Payment'}
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        {isEditing
                            ? 'Update a payment made to a factory'
                            : 'Record a payment made to a factory'}
                    </p>
                </div>
            )}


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

                    {/* Factory */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Factory
                        </label>

                        <select
                            name="factory_id"
                            value={formData.factory_id}
                            onChange={handleChange}
                            disabled={loadingFactories}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >

                            <option value="">
                                {loadingFactories
                                    ? 'Loading factories...'
                                    : 'Select Factory'}
                            </option>

                            {factories.map((factory) => (
                                <option
                                    key={factory.id}
                                    value={factory.id}
                                >
                                    {factory.name}
                                    {factory.address
                                        ? ` - ${factory.address}`
                                        : ''}
                                </option>
                            ))}

                        </select>

                    </div>


                    {/* Due Amount */}

                    {selectedFactory && (
                        <div className="md:col-span-2 rounded-lg bg-slate-50 p-4">

                            <div className="flex items-center justify-between">

                                <span className="text-sm text-slate-500">
                                    Remaining Due
                                </span>

                                <span className="text-lg font-bold text-red-600">
                                    {Number(
                                        getFactoryDue(selectedFactory)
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
                                : navigate('/factory-payments')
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
