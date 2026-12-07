import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    CalendarDays,
    ChevronDown,
    LogOut,
    Menu,
    Settings,
    ShieldCheck,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'
import useForm from '../hooks/useForm'
import Button from './common/Button'
import FormInput from './common/FormInput'
import Modal from './common/Modal'

const initialProfileForm = {
    name: '',
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
}

const pageTitles = {
    '/': 'Dashboard',
    '/factories': 'Factories',
    '/designs': 'Designs Type',
    '/design-items': 'Designs',
    '/colors': 'Colors',
    '/stock': 'Stock',
    '/sales': 'Sales',
    '/customers': 'Customers',
    '/payments': 'Payments',
    '/factory-payments': 'Factory Payments',
    '/expenses': 'Expenses',
    '/reports': 'Reports',
    '/users': 'Users & Roles',
}

export default function Topbar({ setOpen }) {
    const { user, logout, updateProfile } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [menuOpen, setMenuOpen] = useState(false)
    const [showProfileModal, setShowProfileModal] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const menuRef = useRef(null)

    const {
        form,
        setForm,
        handleChange,
        resetForm,
    } = useForm(initialProfileForm)

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)

        return () => {
            document.removeEventListener(
                'mousedown',
                handleClickOutside
            )
        }
    }, [])

    const initials = (user?.name || '?')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')

    const currentTitle = location.pathname.startsWith('/reports/stock/')
        ? 'Stock Report Details'
        : pageTitles[location.pathname] || 'Dashboard'

    const today = new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })

    const openProfileModal = () => {
        setMenuOpen(false)
        setError('')
        setForm({
            name: user?.name || '',
            username: user?.username || '',
            email: user?.email || '',
            password: '',
            password_confirmation: '',
        })
        setShowProfileModal(true)
    }

    const closeProfileModal = () => {
        if (saving) {
            return
        }

        setShowProfileModal(false)
        setError('')
        resetForm()
    }

    const handleLogout = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to log out?'
        )

        if (!confirmed) {
            return
        }

        setLoggingOut(true)
        setMenuOpen(false)

        await logout()

        navigate('/login', { replace: true })
    }

    const handleProfileSubmit = async (event) => {
        event.preventDefault()

        if (!form.name.trim() || !form.username.trim()) {
            setError('Name and username are required.')
            return
        }

        if (form.password) {
            if (form.password.length < 8) {
                setError('Password must be at least 8 characters.')
                return
            }

            if (form.password !== form.password_confirmation) {
                setError('Password confirmation does not match.')
                return
            }
        }

        const payload = {
            name: form.name.trim(),
            username: form.username.trim(),
            email: form.email.trim() || null,
        }

        if (form.password) {
            payload.password = form.password
            payload.password_confirmation = form.password_confirmation
        }

        try {
            setSaving(true)
            setError('')

            await updateProfile(payload)

            setShowProfileModal(false)
            resetForm()
        } catch (requestError) {
            const responseData = requestError.response?.data
            const firstValidationError = responseData?.errors
                ? Object.values(responseData.errors).flat()[0]
                : null

            setError(
                firstValidationError ||
                    responseData?.message ||
                    'Unable to update profile.'
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl lg:px-6">

                <div className="flex min-w-0 items-center gap-3">

                    <button
                        onClick={() => setOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
                        aria-label="Open menu"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="min-w-0">
                        <p className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:block">
                            Shop MIS
                        </p>

                        <h1 className="truncate text-base font-semibold text-slate-800">
                            {currentTitle}
                        </h1>
                    </div>

                </div>

                <div className="flex items-center gap-2 sm:gap-3">

                    <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 md:flex">
                        <CalendarDays size={14} className="text-indigo-500" />

                        {today}
                    </div>

                    <div className="relative" ref={menuRef}>

                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/40 sm:pr-3"
                        >

                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-sm">
                                {initials}
                            </div>

                            <div className="hidden text-left sm:block">
                                <p className="text-sm font-semibold text-slate-800">
                                    {user?.name || 'User'}
                                </p>

                                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                                    <ShieldCheck size={11} className="text-indigo-500" />

                                    {user?.role?.name || 'No role'}
                                </p>
                            </div>

                            <ChevronDown
                                size={16}
                                className={`hidden text-slate-400 transition sm:block ${
                                    menuOpen ? 'rotate-180' : ''
                                }`}
                            />

                        </button>


                    {menuOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">

                            <button
                                type="button"
                                onClick={openProfileModal}
                                className="w-full border-b border-slate-100 bg-gradient-to-br from-indigo-50 via-white to-white px-4 py-4 text-left transition hover:from-indigo-100"
                            >
                                <div className="flex items-center gap-3">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/20">
                                        {initials}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-800">
                                            {user?.name || 'User'}
                                        </p>

                                        <p className="truncate text-xs text-slate-500">
                                            @{user?.username || 'user'}
                                        </p>

                                        <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                                            <ShieldCheck size={11} />

                                            {user?.role?.name || 'No role'}
                                        </p>
                                    </div>

                                </div>
                            </button>


                            <div className="p-2">

                                <button
                                    type="button"
                                    onClick={openProfileModal}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                        <Settings size={16} />
                                    </div>

                                    <div className="text-left">
                                        <p className="font-medium">
                                            Settings
                                        </p>

                                        <p className="text-xs text-slate-400">
                                            Edit your account
                                        </p>
                                    </div>
                                </button>


                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500">
                                        <LogOut size={16} />
                                    </div>

                                    <div className="text-left">
                                        <p className="font-medium">
                                            {loggingOut
                                                ? 'Logging out...'
                                                : 'Logout'}
                                        </p>

                                        <p className="text-xs text-red-400">
                                            Sign out of this account
                                        </p>
                                    </div>
                                </button>

                            </div>

                        </div>
                    )}

                </div>

                </div>

            </header>


            <Modal
                open={showProfileModal}
                onClose={closeProfileModal}
                title="Edit Profile"
                description="Update your name, username, email or password."
                disabled={saving}
                maxWidthClass="max-w-xl"
                footer={
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={closeProfileModal}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            onClick={handleProfileSubmit}
                            loading={saving}
                        >
                            Save Changes
                        </Button>
                    </div>
                }
            >
                <form
                    onSubmit={handleProfileSubmit}
                    className="space-y-4 p-6"
                >

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="flex items-center gap-4 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-white p-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/20">
                            {initials}
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                {user?.name || 'User'}
                            </p>

                            <p className="text-xs text-slate-500">
                                {user?.role?.name || 'No role'}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <FormInput
                            label="Full Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Your name"
                            required
                            disabled={saving}
                        />

                        <FormInput
                            label="Username"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            placeholder="Login username"
                            required
                            disabled={saving}
                        />

                        <div className="sm:col-span-2">
                            <FormInput
                                label="Email (optional)"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="name@shop.com"
                                disabled={saving}
                            />
                        </div>

                        <FormInput
                            label="New Password (optional)"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Leave blank to keep current"
                            disabled={saving}
                        />

                        <FormInput
                            label="Confirm Password"
                            name="password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            placeholder="Repeat new password"
                            disabled={saving}
                        />

                    </div>

                    <p className="text-xs text-slate-400">
                        Leave the password fields empty if you do not want to change your password.
                    </p>

                </form>
            </Modal>
        </>
    )
}
