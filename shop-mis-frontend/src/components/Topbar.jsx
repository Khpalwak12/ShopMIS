import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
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

export default function Topbar({ setOpen }) {
    const { user, logout, updateProfile } = useAuth()
    const navigate = useNavigate()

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

                <div className="relative" ref={menuRef}>

                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-slate-200 hover:bg-slate-50"
                    >

                        <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
                            {initials}
                        </div>

                        <div className="hidden sm:block text-left">
                            <p className="text-sm font-medium text-slate-800">
                                {user?.name || 'User'}
                            </p>

                            <p className="flex items-center gap-1 text-xs text-slate-400">
                                <ShieldCheck size={12} />

                                {user?.role?.name || 'No role'}
                            </p>
                        </div>

                        <ChevronDown
                            size={16}
                            className={`hidden sm:block text-slate-400 transition ${
                                menuOpen ? 'rotate-180' : ''
                            }`}
                        />

                    </button>


                    {menuOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border bg-white shadow-lg">

                            <button
                                type="button"
                                onClick={openProfileModal}
                                className="w-full border-b bg-slate-50 px-4 py-4 text-left transition hover:bg-slate-100"
                            >
                                <div className="flex items-center gap-3">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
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
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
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

                    <div className="flex items-center gap-4 rounded-xl border bg-slate-50 p-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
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
