import { useState } from 'react'
import api from '../services/api'

export default function useCrud(endpoint) {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const fetchData = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get(endpoint)

            setData(response.data?.data ?? [])
        } catch (error) {
            console.error(error)
            setData([])
            setError(
                error.response?.data?.message ||
                'Unable to load data.'
            )
        } finally {
            setLoading(false)
        }
    }

    const create = async (payload) => {
        try {
            setSaving(true)
            setError('')

            await api.post(endpoint, payload)

            await fetchData()

            return true
        } catch (error) {
            console.error(error)

            setError(
                error.response?.data?.message ||
                'Unable to create data.'
            )

            return false
        } finally {
            setSaving(false)
        }
    }

    const update = async (id, payload) => {
        try {
            setSaving(true)
            setError('')

            await api.put(`${endpoint}/${id}`, payload)

            await fetchData()

            return true
        } catch (error) {
            console.error(error)

            setError(
                error.response?.data?.message ||
                'Unable to update data.'
            )

            return false
        } finally {
            setSaving(false)
        }
    }

    const remove = async (id) => {
        try {
            setSaving(true)
            setError('')

            await api.delete(`${endpoint}/${id}`)

            await fetchData()

            return true
        } catch (error) {
            console.error(error)

            setError(
                error.response?.data?.message ||
                'Unable to delete data.'
            )

            return false
        } finally {
            setSaving(false)
        }
    }

    return {
        data,
        loading,
        saving,
        error,
        setError,
        fetchData,
        create,
        update,
        remove,
    }
}