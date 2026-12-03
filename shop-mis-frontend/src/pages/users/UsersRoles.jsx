import { useState } from 'react'
import {
    ShieldCheck,
    Users as UsersIcon,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'
import Roles from './Roles'
import Users from './Users'

export default function UsersRoles() {
    const { can } = useAuth()

    const canViewUsers = can('users.view')
    const canViewRoles = can('roles.view')

    const [activeTab, setActiveTab] = useState(
        canViewUsers ? 'users' : 'roles'
    )

    const tabs = [
        {
            key: 'users',
            label: 'Users',
            icon: UsersIcon,
            visible: canViewUsers,
        },
        {
            key: 'roles',
            label: 'Roles',
            icon: ShieldCheck,
            visible: canViewRoles,
        },
    ].filter((tab) => tab.visible)

    return (
        <div className="space-y-6">

            <div>
                <h2 className="text-2xl font-bold text-slate-800">
                    Users & Roles
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Manage staff accounts and control what each role can
                    access.
                </p>
            </div>


            <div className="flex flex-wrap gap-2 rounded-xl border bg-white p-2">

                {tabs.map((tab) => {
                    const Icon = tab.icon

                    const isActive = activeTab === tab.key

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <Icon size={17} />

                            {tab.label}
                        </button>
                    )
                })}

            </div>


            {activeTab === 'users' && canViewUsers && <Users />}

            {activeTab === 'roles' && canViewRoles && <Roles />}

        </div>
    )
}
