import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import NoticeContext from './noticeContext'

export function NoticeProvider({ children }) {
    const [notice, setNotice] = useState(null)

    const showSuccess = useCallback((message, title = 'Success') => {
        setNotice({ type: 'success', title, message })
    }, [])

    const showError = useCallback((message, title = 'Error') => {
        setNotice({ type: 'error', title, message })
    }, [])

    const clearNotice = useCallback(() => {
        setNotice(null)
    }, [])

    useEffect(() => {
        if (!notice || notice.type !== 'success') {
            return
        }

        const timer = window.setTimeout(() => {
            setNotice(null)
        }, 3000)

        return () => window.clearTimeout(timer)
    }, [notice])

    return (
        <NoticeContext.Provider
            value={{ showSuccess, showError, clearNotice }}
        >
            {children}

            {notice && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={clearNotice}
                    />

                    <div className="relative w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl">
                        <button
                            type="button"
                            onClick={clearNotice}
                            className="absolute right-3 top-3 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Close message"
                        >
                            <X size={18} />
                        </button>

                        <div
                            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                                notice.type === 'success'
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-red-100 text-red-600'
                            }`}
                        >
                            {notice.type === 'success' ? (
                                <CheckCircle2 size={26} />
                            ) : (
                                <X size={26} />
                            )}
                        </div>

                        <h3 className="mt-4 text-base font-semibold text-slate-800">
                            {notice.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            {notice.message}
                        </p>

                        {notice.type === 'success' && (
                            <p className="mt-3 text-xs text-slate-400">
                                This window will close automatically.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </NoticeContext.Provider>
    )
}
