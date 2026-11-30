import { useState } from 'react'

export default function useForm(initialValues) {
    const [form, setForm] = useState(initialValues)

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const resetForm = () => {
        setForm(initialValues)
    }

    const setField = (name, value) => {
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    return {
        form,
        setForm,
        handleChange,
        resetForm,
        setField,
    }
}