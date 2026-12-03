import { useEffect, useState } from 'react'
import {
    Pencil,
    Search,
    ShieldCheck,
    Trash2,
} from 'lucide-react'

import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useCrud from '../../hooks/useCrud'
import useForm from '../../hooks/useForm'
import Button from '../../components/common/Button'
import FormInput from '../../components/common/FormInput'
import Modal from '../../components/common/Modal'

const initialForm = {
    name: '',
    username: '',
    email: '',
    role_id: '',
    password: '',
    password_confirmation: '',
    is_active: true,
}

export default function Users() {
    const { user: currentUser, can } = useAuth()

    const {
        data: users,
        loading,
        saving,
        error,
        setError,
        fetchData,
        create,
        update,
        remove,
    } = useCrud('/users')

    const {
        form,
        setForm,
        handleChange,
        resetForm,
        setField,
    } = useForm(initialForm)

    const [roles, setRoles] = useState([])
    const [search, setSearch] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingUser, setEditingUser] = useState(null)

    useEffect(() => {
        fetchData()
    }, [fetchData])

    useEffect(() => {
        api.get('/roles')
            .then((response) => {
                setRoles(response.data?.data ?? [])
            })
            .catch(() => {
                setRoles([])
            })
    }, [])

    const openCreateModal = () => {
        setEditingUser(null)
        setError('')
        resetForm()
        setShowModal(true)
    }

    const openEditModal = (user) => {
        setEditingUser(user)
        setError('')
        setForm({
            name: user.name || '',
            username: user.username || '',
            email: user.email || '',
            role_id: user.role_id || '',
            password: '',
            password_confirmation: '',
            is_active: Boolean(user.is_active),
        })
        setShowModal(true)
    }

    const closeModal = () => {
        if (saving) {
            return
        }

        setShowModal(false)
        setEditingUser(null)
        resetForm()
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (
            !form.name.trim() ||
            !form.username.trim() ||
            !form.role_id
        ) {
            setError('Name, username and role are required.')
            return
        }

        if (!editingUser || form.password) {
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
            role_id: Number(form.role_id),
            is_active: form.is_active,
        }

        if (!editingUser || form.password) {
            payload.password = form.password
            payload.password_confirmation = form.password_confirmation
        }

        const success = editingUser
            ? await update(editingUser.id, payload)
            : await create(payload)

        if (success) {
            closeModal()
        }
    }

    const handleDelete = async (user) => {
        if (user.id === currentUser?.id) {
            setError('You cannot delete your own account.')
            return
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${user.name}?`
        )

        if (!confirmed) {
            return
        }

        await remove(user.id)
    }

    const searchText = search.toLowerCase().trim()

    const filteredUsers = users.filter((user) => (
        user.name?.toLowerCase().includes(searchText) ||
        user.username?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText) ||
        user.role?.name?.toLowerCase().includes(searchText)
    ))

    return (
        <div className="space-y-6">

            {error && !showModal && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            <div className="overflow-hidden rounded-xl border bg-white">

                <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">
                            System Users
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {filteredUsers.length} users
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                        <div className="relative">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3 top-3 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search user..."
                                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-slate-500 sm:w-64"
                            />
                        </div>

                        {can('users.create') && (
                            <Button onClick={openCreateModal}>
                                + Add User
                            </Button>
                        )}

                    </div>
                </div>


                {loading ? (
                    <div className="p-10 text-center text-slate-500">
                        Loading users...
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-10 text-center">
                        <p className="text-slate-500">
                            No users found.
                        </p>

                        {can('users.create') && (
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="mt-3 text-sm font-medium text-slate-800 hover:underline"
                            >
                                Add your first user
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">

                            <thead className="border-b bg-slate-50">
                                <tr>
                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        #
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Name
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Username
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Email
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Role
                                    </th>

                                    <th className="px-5 py-3 font-medium text-slate-600">
                                        Status
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium text-slate-600">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {filteredUsers.map((user, index) => (
                                    <tr
                                        key={user.id}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4 text-slate-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">

                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold uppercase text-white">
                                                    {user.name?.charAt(0) || '?'}
                                                </div>

                                                <div>
                                                    <div className="font-medium text-slate-800">
                                                        {user.name}
                                                    </div>

                                                    {user.id === currentUser?.id && (
                                                        <div className="text-xs text-slate-400">
                                                            You
                                                        </div>
                                                    )}
                                                </div>

                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {user.username}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {user.email || '-'}
                                        </td>

                                        <td className="px-5 py-4">
                                            {user.role ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                                    <ShieldCheck size={13} />

                                                    {user.role.name}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400">
                                                    No role
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    user.is_active
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-red-50 text-red-600'
                                                }`}
                                            >
                                                {user.is_active
                                                    ? 'Active'
                                                    : 'Disabled'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1">

                                                {can('users.update') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(user)
                                                        }
                                                        title="Edit user"
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                )}

                                                {can('users.delete') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(user)
                                                        }
                                                        title="Delete user"
                                                        disabled={
                                                            user.id ===
                                                            currentUser?.id
                                                        }
                                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>


            <Modal
                open={showModal}
                onClose={closeModal}
                title={
                    editingUser ? 'Edit User' : 'Add User'
                }
                description={
                    editingUser
                        ? 'Update the account details and role assignment.'
                        : 'Create an account and assign a role.'
                }
                disabled={saving}
                maxWidthClass="max-w-2xl"
                footer={
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={closeModal}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            onClick={handleSubmit}
                            loading={saving}
                        >
                            {editingUser
                                ? 'Update User'
                                : 'Save User'}
                        </Button>
                    </div>
                }
            >
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 p-6"
                >

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <FormInput
                            label="Full Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Staff member name"
                            required
                            autoFocus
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

                        <FormInput
                            label="Email (optional)"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="name@shop.com"
                            disabled={saving}
                        />

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Role
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <select
                                name="role_id"
                                value={form.role_id}
                                onChange={handleChange}
                                required
                                disabled={saving}
                                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 disabled:bg-slate-100"
                            >
                                <option value="">
                                    Select a role
                                </option>

                                {roles.map((role) => (
                                    <option
                                        key={role.id}
                                        value={role.id}
                                    >
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <FormInput
                            label={
                                editingUser
                                    ? 'New Password (optional)'
                                    : 'Password'
                            }
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="At least 8 characters"
                            required={!editingUser}
                            disabled={saving}
                        />

                        <FormInput
                            label="Confirm Password"
                            name="password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            placeholder="Repeat password"
                            required={!editingUser}
                            disabled={saving}
                        />

                    </div>


                    <label className="flex items-center gap-3 rounded-lg border px-4 py-3">
                        <input
                            type="checkbox"
                            checked={form.is_active}
                            onChange={(event) =>
                                setField(
                                    'is_active',
                                    event.target.checked
                                )
                            }
                            disabled={saving}
                            className="h-4 w-4 rounded border-slate-300"
                        />

                        <span className="text-sm text-slate-700">
                            Account is active and allowed to sign in
                        </span>
                    </label>

                </form>
            </Modal>

        </div>
    )
}
