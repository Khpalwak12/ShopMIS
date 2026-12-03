import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
    Eye,
    EyeOff,
    Lock,
    LogIn,
    ShieldCheck,
    User,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function Login() {
    const { login, token, loading } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [form, setForm] = useState({
        username: '',
        password: '',
    })
    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const from = location.state?.from?.pathname || '/'

    if (!loading && token) {
        return <Navigate to={from} replace />
    }

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!form.username.trim() || !form.password) {
            setError('Username and password are required.')
            return
        }

        try {
            setSubmitting(true)
            setError('')

            await login(form.username.trim(), form.password)

            navigate(from, { replace: true })
        } catch (requestError) {
            setError(
                requestError.response?.data?.errors?.username?.[0] ||
                    requestError.response?.data?.message ||
                    'Unable to log in. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">

            <div className="w-full max-w-md">

                <div className="mb-8 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/20">
                        <ShieldCheck size={30} />
                    </div>

                    <h1 className="mt-4 text-3xl font-bold text-white">
                        Shop MIS
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        Wholesale Shop Management System
                    </p>

                </div>


                <div className="rounded-2xl bg-white p-8 shadow-2xl">

                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-slate-800">
                            Sign in to your account
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Enter your username and password to continue.
                        </p>
                    </div>


                    {error && (
                        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}


                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Username
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className="pointer-events-none absolute left-3 top-3 text-slate-400"
                                />

                                <input
                                    type="text"
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    autoComplete="username"
                                    autoFocus
                                    placeholder="Enter username"
                                    className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-slate-500"
                                />
                            </div>
                        </div>


                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="pointer-events-none absolute left-3 top-3 text-slate-400"
                                />

                                <input
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    placeholder="Enter password"
                                    className="w-full rounded-lg border py-2.5 pl-10 pr-11 text-sm outline-none transition focus:border-slate-500"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                                    title={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>


                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? (
                                'Signing in...'
                            ) : (
                                <>
                                    <LogIn size={18} />

                                    Sign In
                                </>
                            )}
                        </button>

                    </form>

                </div>


                <p className="mt-6 text-center text-xs text-slate-500">
                    Access is limited to authorized shop staff only.
                </p>

            </div>

        </div>
    )
}
