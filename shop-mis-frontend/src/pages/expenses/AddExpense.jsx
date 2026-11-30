import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import useNotice from '../../hooks/useNotice'

export default function AddExpense() {
    const navigate = useNavigate()
    const { showSuccess, showError } = useNotice()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [formData, setFormData] = useState({
        category_name: '',
        amount: '',
        expense_date: new Date().toISOString().split('T')[0],
        description: '',
    })

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        if (!formData.category_name.trim()) {
            setError('Please enter an expense category.')
            return
        }

        if (!formData.amount || Number(formData.amount) <= 0) {
            setError('Please enter a valid expense amount.')
            return
        }

        if (!formData.expense_date) {
            setError('Please select an expense date.')
            return
        }

        try {
            setLoading(true)

            const response = await api.post('/expenses', {
                category_name: formData.category_name.trim(),
                amount: Number(formData.amount),
                expense_date: formData.expense_date,
                description: formData.description.trim() || null,
            })

            showSuccess(
                response.data?.message ||
                    'Expense recorded successfully.',
                'Expense Recorded'
            )

            navigate('/expenses')
        } catch (error) {
            console.error('Expense Store Error:', error)

            const validationErrors =
                error.response?.data?.errors

            const message = validationErrors
                ? Object.values(validationErrors)[0]?.[0] ||
                  'Please check the entered information.'
                : error.response?.data?.message ||
                  'Failed to save expense.'

            setError(message)
            showError(message, 'Save Failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-3xl space-y-6">

            {/* Header */}

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Add Expense
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Record a new business expense
                </p>
            </div>


            {/* Form */}

            <form
                onSubmit={handleSubmit}
                className="rounded-xl border bg-white p-6 shadow-sm"
            >

                {/* Error */}

                {error && (
                    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Expense Category */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Expense Category
                            <span className="ml-1 text-red-500">
                                *
                            </span>
                        </label>

                        <input
                            type="text"
                            name="category_name"
                            value={formData.category_name}
                            onChange={handleChange}
                            placeholder="Enter expense category"
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>


                    {/* Amount */}

                    <div>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Amount
                            <span className="ml-1 text-red-500">
                                *
                            </span>
                        </label>

                        <div className="relative">

                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleChange}
                                min="0.01"
                                step="0.01"
                                placeholder="Enter amount"
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 pr-16 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />

                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                                AFN
                            </span>

                        </div>

                    </div>


                    {/* Expense Date */}

                    <div>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Expense Date
                            <span className="ml-1 text-red-500">
                                *
                            </span>
                        </label>

                        <input
                            type="date"
                            name="expense_date"
                            value={formData.expense_date}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>


                    {/* Description */}

                    <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Enter expense description..."
                            className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />

                    </div>

                </div>


                {/* Buttons */}

                <div className="mt-6 flex justify-end gap-3 border-t pt-5">

                    <button
                        type="button"
                        onClick={() => navigate('/expenses')}
                        disabled={loading}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Saving...' : 'Save Expense'}
                    </button>

                </div>

            </form>

        </div>
    )
}