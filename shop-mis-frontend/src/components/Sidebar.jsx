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
    Store,
    X,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const menuSections = [
    {
        label: 'Overview',
        items: [
            {
                name: 'Dashboard',
                path: '/',
                icon: LayoutDashboard,
                permission: 'dashboard.view',
            },
        ],
    },
    {
        label: 'Inventory',
        items: [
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
        ],
    },
    {
        label: 'Sales & Finance',
        items: [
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
        ],
    },
    {
        label: 'Insights',
        items: [
            {
                name: 'Reports',
                path: '/reports',
                icon: BarChart3,
                permission: 'reports.view',
            },
        ],
    },
    {
        label: 'Administration',
        items: [
            {
                name: 'Users & Roles',
                path: '/users',
                icon: ShieldCheck,
                permissions: ['users.view', 'roles.view'],
            },
        ],
    },
]

export default function Sidebar({ open, setOpen }) {
    const { can } = useAuth()

    const visibleSections = menuSections
        .map((section) => ({
            ...section,
            items: section.items.filter((item) => {
                const required = item.permissions || [item.permission]

                return required.some((permission) => can(permission))
            }),
        }))
        .filter((section) => section.items.length > 0)

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            <aside
                className={`
                    fixed top-0 left-0 z-50
                    flex h-screen w-64 flex-col
                    border-r border-slate-800/70
                    bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900
                    transition-transform duration-300
                    ${open
                        ? 'translate-x-0'
                        : '-translate-x-full'
                    }
                    lg:translate-x-0
                `}
            >

                <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 px-5">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
                            <Store size={20} />
                        </div>

                        <div>
                            <h1 className="text-base font-bold leading-tight text-white">
                                Shop MIS
                            </h1>

                            <p className="text-[11px] text-slate-400">
                                Wholesale Management
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={() => setOpen(false)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>

                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4">

                    {visibleSections.map((section) => (
                        <div key={section.label} className="mb-2">

                            <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                {section.label}
                            </p>

                            <div className="space-y-1">

                                {section.items.map((item) => {

                                    const Icon = item.icon

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            end={item.path === '/'}
                                            onClick={() => setOpen(false)}
                                            className={({ isActive }) =>
                                                `
                                                group relative flex items-center gap-3
                                                rounded-xl px-3 py-2.5
                                                text-sm font-medium transition
                                                ${isActive
                                                    ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                                }
                                                `
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <span
                                                        className={`
                                                            absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2
                                                            rounded-r-full bg-indigo-400 transition-opacity
                                                            ${isActive ? 'opacity-100' : 'opacity-0'}
                                                        `}
                                                    />

                                                    <span
                                                        className={`
                                                            flex h-8 w-8 items-center justify-center
                                                            rounded-lg transition
                                                            ${isActive
                                                                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                                                                : 'bg-slate-900 text-slate-400 group-hover:text-slate-200'
                                                            }
                                                        `}
                                                    >
                                                        <Icon size={17} />
                                                    </span>

                                                    <span className="truncate">
                                                        {item.name}
                                                    </span>
                                                </>
                                            )}
                                        </NavLink>
                                    )
                                })}

                            </div>

                        </div>
                    ))}

                </nav>

                <div className="shrink-0 border-t border-white/5 p-4">

                    <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">

                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>

                            <p className="text-xs font-medium text-slate-300">
                                System online
                            </p>
                        </div>

                        <p className="mt-1 text-[11px] text-slate-500">
                            Shop MIS v1.0
                        </p>

                    </div>

                </div>

            </aside>
        </>
    )
}
