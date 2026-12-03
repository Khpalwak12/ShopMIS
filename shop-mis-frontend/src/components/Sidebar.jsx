import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    Factory,
    Palette,
    Shirt,
    Layers,
    Package,
    ShoppingCart,
    Users,
    CreditCard,
    Wallet,
    Receipt,
    BarChart3,
    ShieldCheck,
    X,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const menuItems = [
    {
        name: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
        permission: 'dashboard.view',
    },
    {
        name: 'Factories',
        path: '/factories',
        icon: Factory,
        permission: 'factories.view',
    },
    {
        name: 'Designs Type',
        path: '/designs',
        icon: Shirt,
        permission: 'designs.view',
    },
    {
        name: 'Designs',
        path: '/design-items',
        icon: Layers,
        permission: 'design-items.view',
    },
    {
        name: 'Colors',
        path: '/colors',
        icon: Palette,
        permission: 'colors.view',
    },
    {
        name: 'Stock',
        path: '/stock',
        icon: Package,
        permission: 'stock.view',
    },
    {
        name: 'Sales',
        path: '/sales',
        icon: ShoppingCart,
        permission: 'sales.view',
    },
    {
        name: 'Customers',
        path: '/customers',
        icon: Users,
        permission: 'customers.view',
    },
    {
        name: 'Payments',
        path: '/payments',
        icon: CreditCard,
        permission: 'payments.view',
    },
    {
        name: 'Factory Payments',
        path: '/factory-payments',
        icon: Wallet,
        permission: 'factory-payments.view',
    },
    {
        name: 'Expenses',
        path: '/expenses',
        icon: Receipt,
        permission: 'expenses.view',
    },
    {
        name: 'Reports',
        path: '/reports',
        icon: BarChart3,
        permission: 'reports.view',
    },
    {
        name: 'Users & Roles',
        path: '/users',
        icon: ShieldCheck,
        permissions: ['users.view', 'roles.view'],
    },
]

export default function Sidebar({ open, setOpen }) {
    const { can } = useAuth()

    const visibleItems = menuItems.filter((item) => {
        const required = item.permissions || [item.permission]

        return required.some((permission) => can(permission))
    })

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            <aside
                className={`
                    fixed top-0 left-0 z-50
                    h-screen w-64
                    bg-white border-r
                    transition-transform duration-300
                    ${open
                        ? 'translate-x-0'
                        : '-translate-x-full'
                    }
                    lg:translate-x-0
                `}
            >

                <div className="h-16 px-5 border-b flex items-center justify-between">

                    <div>
                        <h1 className="text-xl font-bold text-slate-800">
                            Shop MIS
                        </h1>

                        <p className="text-xs text-slate-400">
                            Wholesale Management
                        </p>
                    </div>

                    <button
                        onClick={() => setOpen(false)}
                        className="lg:hidden text-slate-500"
                    >
                        <X size={22} />
                    </button>

                </div>

                <nav className="h-[calc(100vh-4rem)] space-y-1 overflow-y-auto p-4">

                    {visibleItems.map((item) => {

                        const Icon = item.icon

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setOpen(false)}
                                className={({ isActive }) =>
                                    `
                                    flex items-center gap-3
                                    px-4 py-3 rounded-lg
                                    text-sm font-medium
                                    transition
                                    ${isActive
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-slate-100'
                                    }
                                    `
                                }
                            >
                                <Icon size={19} />

                                <span>
                                    {item.name}
                                </span>
                            </NavLink>
                        )
                    })}

                </nav>

            </aside>
        </>
    )
}
