import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Menu, ShieldCheck } from 'lucide-react'

import useAuth from '../hooks/useAuth'

export default function Topbar({ setOpen }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [loggingOut, setLoggingOut] = useState(false)

    const handleLogout = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to log out?'
        )

        if (!confirmed) {
            return
        }

        setLoggingOut(true)

        await logout()

        navigate('/login', { replace: true })
    }

    const initials = (user?.name || '?')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')

    return (
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 lg:px-6">

            <button
                onClick={() => setOpen(true)}
                className="lg:hidden text-slate-600"
            >
                <Menu size={24} />
            </button>

            <div className="hidden lg:block">
                <p className="text-sm text-slate-500">
                    Wholesale Shop Management System
                </p>
            </div>

            <div className="flex items-center gap-4">

                <div className="flex items-center gap-3 border-r pr-4">

                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
                        {initials}
                    </div>

                    <div className="hidden sm:block">
                        <p className="text-sm font-medium text-slate-800">
                            {user?.name || 'User'}
                        </p>

                        <p className="flex items-center gap-1 text-xs text-slate-400">
                            <ShieldCheck size={12} />

                            {user?.role?.name || 'No role'}
                        </p>
                    </div>

                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    title="Log out"
                    className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <LogOut size={17} />

                    <span className="hidden sm:inline">
                        {loggingOut ? 'Logging out...' : 'Logout'}
                    </span>
                </button>

            </div>

        </header>
    )
}
