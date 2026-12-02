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
    X,
} from 'lucide-react'

const menuItems = [
    {
        name: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
    },
    {
        name: 'Factories',
        path: '/factories',
        icon: Factory,
    },
    {
        name: 'Designs Type',
        path: '/designs',
        icon: Shirt,
    },
    {
        name: 'Designs',
        path: '/design-items',
        icon: Layers,
    },
    {
        name: 'Colors',
        path: '/colors',
        icon: Palette,
    },
    {
        name: 'Stock',
        path: '/stock',
        icon: Package,
    },
    {
        name: 'Sales',
        path: '/sales',
        icon: ShoppingCart,
    },
    {
        name: 'Customers',
        path: '/customers',
        icon: Users,
    },
    {
        name: 'Payments',
        path: '/payments',
        icon: CreditCard,
    },
    {
        name: 'Factory Payments',
        path: '/factory-payments',
        icon: Wallet,
    },
    {
        name: 'Expenses',
        path: '/expenses',
        icon: Receipt,
    },
    {
        name: 'Reports',
        path: '/reports',
        icon: BarChart3,
    },
]

export default function Sidebar({ open, setOpen }) {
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

                <nav className="p-4 space-y-1">

                    {menuItems.map((item) => {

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