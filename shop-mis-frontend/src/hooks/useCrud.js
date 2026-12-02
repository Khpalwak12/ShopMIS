import { useCallback, useState } from 'react'
import api from '../services/api'
import useNotice from './useNotice'

export default function useCrud(endpoint) {
    const { showSuccess, showError } = useNotice()

    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const fetchData = useCallback(async () => {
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
    }, [endpoint])

    const create = async (payload) => {
        try {
            setSaving(true)
            setError('')

            const response = await api.post(endpoint, payload)

            await fetchData()

            showSuccess(
                response.data?.message ||
                    'Record created successfully.',
                'Created'
            )

            return true
        } catch (error) {
            console.error(error)

            const message =
                error.response?.data?.message ||
                'Unable to create data.'

            setError(message)
            showError(message, 'Create Failed')

            return false
        } finally {
            setSaving(false)
        }
    }

    const update = async (id, payload) => {
        try {
            setSaving(true)
            setError('')

            const response = await api.put(
                `${endpoint}/${id}`,
                payload
            )

            await fetchData()

            showSuccess(
                response.data?.message ||
                    'Record updated successfully.',
                'Updated'
            )

            return true
        } catch (error) {
            console.error(error)

            const message =
                error.response?.data?.message ||
                'Unable to update data.'

            setError(message)
            showError(message, 'Update Failed')

            return false
        } finally {
            setSaving(false)
        }
    }

    const remove = async (id) => {
        try {
            setSaving(true)
            setError('')

            const response = await api.delete(
                `${endpoint}/${id}`
            )

            await fetchData()

            showSuccess(
                response.data?.message ||
                    'Record deleted successfully.',
                'Deleted'
            )

            return true
        } catch (error) {
            console.error(error)

            const message =
                error.response?.data?.message ||
                'Unable to delete data.'

            setError(message)
            showError(message, 'Delete Failed')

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