import { useEffect, useMemo, useState } from 'react'
import {
    Pencil,
    ShieldCheck,
    Trash2,
    Users as UsersIcon,
} from 'lucide-react'

import api from '../../services/api'
import useAuth from '../../hooks/useAuth'
import useCrud from '../../hooks/useCrud'
import useForm from '../../hooks/useForm'
import Button from '../../components/common/Button'
import FormInput from '../../components/common/FormInput'
import Modal from '../../components/common/Modal'

const MODULE_LABELS = {
    dashboard: 'Dashboard',
    factories: 'Factories',
    designs: 'Designs Type',
    'design-items': 'Designs',
    colors: 'Colors',
    stock: 'Stock',
    sales: 'Sales',
    customers: 'Customers',
    payments: 'Payments',
    'factory-payments': 'Factory Payments',
    expenses: 'Expenses',
    reports: 'Reports',
    users: 'Users',
    roles: 'Roles',
}

const ACTION_LABELS = {
    view: 'View',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
}

const initialForm = {
    name: '',
    description: '',
    is_full_access: false,
    permission_ids: [],
}

export default function Roles() {
    const { can } = useAuth()

    const {
        data: roles,
        loading,
        saving,
        error,
        setError,
        fetchData,
        create,
        update,
        remove,
    } = useCrud('/roles')

    const {
        form,
        setForm,
        handleChange,
        resetForm,
        setField,
    } = useForm(initialForm)

    const [permissions, setPermissions] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [editingRole, setEditingRole] = useState(null)

    useEffect(() => {
        fetchData()
    }, [fetchData])

    useEffect(() => {
        api.get('/permissions')
            .then((response) => {
                setPermissions(response.data?.data ?? [])
            })
            .catch(() => {
                setPermissions([])
            })
    }, [])

    const permissionGroups = useMemo(() => {
        const groups = new Map()

        permissions.forEach((permission) => {
            if (!groups.has(permission.module)) {
                groups.set(permission.module, {
                    module: permission.module,
                    label:
                        MODULE_LABELS[permission.module] ||
                        permission.module,
                    permissions: [],
                })
            }

            groups.get(permission.module).permissions.push(permission)
        })

        return Array.from(groups.values())
    }, [permissions])

    const selectedIds = form.permission_ids

    const isSelected = (id) => selectedIds.includes(id)

    const openCreateModal = () => {
        setEditingRole(null)
        setError('')
        resetForm()
        setShowModal(true)
    }

    const openEditModal = (role) => {
        setEditingRole(role)
        setError('')
        setForm({
            name: role.name || '',
            description: role.description || '',
            is_full_access: Boolean(role.is_full_access),
            permission_ids: (role.permissions || []).map(
                (permission) => permission.id
            ),
        })
        setShowModal(true)
    }

    const closeModal = () => {
        if (saving) {
            return
        }

        setShowModal(false)
        setEditingRole(null)
        resetForm()
    }

    const togglePermission = (permission) => {
        if (form.is_full_access) {
            return
        }

        setField(
            'permission_ids',
            isSelected(permission.id)
                ? selectedIds.filter((id) => id !== permission.id)
                : [...selectedIds, permission.id]
        )
    }

    const toggleModule = (group) => {
        if (form.is_full_access) {
            return
        }

        const moduleIds = group.permissions.map(
            (permission) => permission.id
        )

        const allSelected = moduleIds.every(isSelected)

        setField(
            'permission_ids',
            allSelected
                ? selectedIds.filter((id) => !moduleIds.includes(id))
                : Array.from(new Set([...selectedIds, ...moduleIds]))
        )
    }

    const toggleAll = () => {
        if (form.is_full_access) {
            return
        }

        setField(
            'permission_ids',
            selectedIds.length === permissions.length
                ? []
                : permissions.map((permission) => permission.id)
        )
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!form.name.trim()) {
            setError('Role name is required.')
            return
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || null,
            is_full_access: form.is_full_access,
            permission_ids: form.is_full_access
                ? []
                : form.permission_ids,
        }

        const success = editingRole
            ? await update(editingRole.id, payload)
            : await create(payload)

        if (success) {
            closeModal()
        }
    }

    const handleDelete = async (role) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete the role ${role.name}?`
        )

        if (!confirmed) {
            return
        }

        await remove(role.id)
    }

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
                            Roles & Permissions
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Create roles and choose which modules they can use.
                        </p>
                    </div>

                    {can('roles.create') && (
                        <Button onClick={openCreateModal}>
                            + Add Role
                        </Button>
                    )}
                </div>


                {loading ? (
                    <div className="p-10 text-center text-slate-500">
                        Loading roles...
                    </div>
                ) : roles.length === 0 ? (
                    <div className="p-10 text-center">
                        <p className="text-slate-500">
                            No roles found.
                        </p>

                        {can('roles.create') && (
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="mt-3 text-sm font-medium text-slate-800 hover:underline"
                            >
                                Create your first role
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                        {roles.map((role) => (
                            <div
                                key={role.id}
                                className="flex flex-col rounded-xl border p-5"
                            >

                                <div className="flex items-start justify-between">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                                            <ShieldCheck size={20} />
                                        </div>

                                        <div>
                                            <h4 className="font-semibold text-slate-800">
                                                {role.name}
                                            </h4>

                                            <p className="text-xs text-slate-500">
                                                {role.is_full_access
                                                    ? 'Full access'
                                                    : `${role.permissions?.length || 0} permissions`}
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                <p className="mt-4 line-clamp-2 min-h-10 text-sm text-slate-500">
                                    {role.description ||
                                        'No description provided.'}
                                </p>

                                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                                    <UsersIcon size={14} />

                                    {role.users_count ?? 0} assigned{' '}
                                    {(role.users_count ?? 0) === 1
                                        ? 'user'
                                        : 'users'}
                                </div>

                                <div className="mt-5 flex justify-end gap-1 border-t pt-4">

                                    {can('roles.update') && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openEditModal(role)
                                            }
                                            title="Edit role"
                                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                        >
                                            <Pencil size={17} />
                                        </button>
                                    )}

                                    {can('roles.delete') && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(role)
                                            }
                                            title="Delete role"
                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    )}

                                </div>

                            </div>
                        ))}
                    </div>
                )}

            </div>


            <Modal
                open={showModal}
                onClose={closeModal}
                title={
                    editingRole ? 'Edit Role' : 'Add Role'
                }
                description="Set the role name and tick the actions it may perform."
                disabled={saving}
                maxWidthClass="max-w-4xl"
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
                            {editingRole ? 'Update Role' : 'Save Role'}
                        </Button>
                    </div>
                }
            >
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <FormInput
                            label="Role Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Example: Cashier"
                            required
                            autoFocus
                            disabled={saving}
                        />

                        <FormInput
                            label="Description (optional)"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="What is this role responsible for?"
                            disabled={saving}
                        />

                    </div>


                    <label className="flex items-start gap-3 rounded-lg border bg-slate-50 px-4 py-3">
                        <input
                            type="checkbox"
                            checked={form.is_full_access}
                            onChange={(event) =>
                                setField(
                                    'is_full_access',
                                    event.target.checked
                                )
                            }
                            disabled={saving}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                        />

                        <span>
                            <span className="block text-sm font-medium text-slate-800">
                                Full access
                            </span>

                            <span className="block text-xs text-slate-500">
                                This role can use every module and
                                action, including future modules.
                            </span>
                        </span>
                    </label>


                    <div className={form.is_full_access ? 'opacity-50' : ''}>

                        <div className="mb-3 flex items-center justify-between">

                            <div>
                                <h4 className="text-sm font-semibold text-slate-800">
                                    Permissions
                                </h4>

                                <p className="text-xs text-slate-500">
                                    {selectedIds.length} of{' '}
                                    {permissions.length} selected
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={toggleAll}
                                disabled={
                                    form.is_full_access || saving
                                }
                                className="text-xs font-medium text-slate-700 hover:underline disabled:cursor-not-allowed"
                            >
                                {selectedIds.length ===
                                    permissions.length &&
                                permissions.length > 0
                                    ? 'Clear all'
                                    : 'Select all'}
                            </button>

                        </div>


                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {permissionGroups.map((group) => {

                                const allSelected =
                                    group.permissions.length > 0 &&
                                    group.permissions.every(
                                        (permission) =>
                                            isSelected(permission.id)
                                    )

                                return (
                                    <div
                                        key={group.module}
                                        className="rounded-lg border p-4"
                                    >

                                        <label className="flex items-center justify-between gap-3">

                                            <span className="text-sm font-semibold text-slate-700">
                                                {group.label}
                                            </span>

                                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                                <input
                                                    type="checkbox"
                                                    checked={allSelected}
                                                    onChange={() =>
                                                        toggleModule(group)
                                                    }
                                                    disabled={
                                                        form.is_full_access ||
                                                        saving
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300"
                                                />

                                                All
                                            </span>

                                        </label>

                                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                                            {group.permissions.map(
                                                (permission) => (
                                                    <label
                                                        key={permission.id}
                                                        className="flex items-center gap-2 text-xs text-slate-600"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected(
                                                                permission.id
                                                            )}
                                                            onChange={() =>
                                                                togglePermission(
                                                                    permission
                                                                )
                                                            }
                                                            disabled={
                                                                form.is_full_access ||
                                                                saving
                                                            }
                                                            className="h-4 w-4 rounded border-slate-300"
                                                        />

                                                        {ACTION_LABELS[
                                                            permission
                                                                .action
                                                        ] ||
                                                            permission.action}
                                                    </label>
                                                )
                                            )}
                                        </div>

                                    </div>
                                )
                            })}
                        </div>

                    </div>

                </form>
            </Modal>

        </div>
    )
}
