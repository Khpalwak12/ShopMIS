import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

import useAuth from '../hooks/useAuth'

export function ProtectedRoute() {
    const { token, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />

                    <p className="mt-4 text-sm text-slate-500">
                        Loading your session...
                    </p>
                </div>
            </div>
        )
    }

    if (!token) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        )
    }

    return <Outlet />
}

export function RequirePermission({ permission, children }) {
    const { can } = useAuth()

    const permissions = Array.isArray(permission)
        ? permission
        : [permission]

    const allowed = permissions.some((item) => can(item))

    if (!allowed) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="max-w-md rounded-xl border bg-white p-10 text-center shadow-sm">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <ShieldAlert size={28} />
                    </div>

                    <h2 className="mt-4 text-lg font-semibold text-slate-800">
                        Access Denied
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Your role does not have permission to open
                        this page. Contact an administrator if you
                        believe this is a mistake.
                    </p>

                </div>
            </div>
        )
    }

    return children
}
