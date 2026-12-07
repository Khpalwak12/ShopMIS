import { useEffect, useState } from 'react'

import api from '../../services/api'

export const toNumber = (value) => Number(value || 0)

export const formatQuantity = (value) =>
    toNumber(value).toLocaleString()

export const formatMoney = (value) =>
    toNumber(value).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

export const formatDate = (value) => {
    if (!value) {
        return '-'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return date.toLocaleDateString()
}

export async function downloadReportPdf(url, params, filename) {
    const response = await api.get(url, {
        params,
        responseType: 'blob',
    })

    const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
    )

    const link = document.createElement('a')

    link.href = blobUrl
    link.download = filename

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(blobUrl)
}

export function useReport(url, params) {
    const [rows, setRows] = useState([])
    const [summary, setSummary] = useState({})
    const [extra, setExtra] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        setLoading(true)
        setError('')

        api.get(url, { params })
            .then((response) => {
                if (!active) {
                    return
                }

                const data = response.data?.data ?? {}

                setRows(Array.isArray(data.rows) ? data.rows : [])
                setSummary(data.summary ?? {})
                setExtra(data)
            })
            .catch((requestError) => {
                if (!active) {
                    return
                }

                setRows([])
                setSummary({})
                setExtra({})
                setError(
                    requestError.response?.data?.message ||
                    'Failed to load report.'
                )
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })

        return () => {
            active = false
        }
    }, [url, params])

    return { rows, summary, extra, loading, error }
}
