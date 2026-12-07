import { useState } from 'react'
import {
    Factory,
    Package,
    Receipt,
    ShoppingCart,
    Users,
} from 'lucide-react'

import CustomersReport from './CustomersReport'
import ExpensesReport from './ExpensesReport'
import FactoriesReport from './FactoriesReport'
import SalesReport from './SalesReport'
import StockReport from './StockReport'

const tabs = [
    {
        key: 'stock',
        label: 'Stock',
        icon: Package,
        component: StockReport,
    },
    {
        key: 'factories',
        label: 'Factories',
        icon: Factory,
        component: FactoriesReport,
    },
    {
        key: 'sales',
        label: 'Sales',
        icon: ShoppingCart,
        component: SalesReport,
    },
    {
        key: 'customers',
        label: 'Customers',
        icon: Users,
        component: CustomersReport,
    },
    {
        key: 'expenses',
        label: 'Expenses',
        icon: Receipt,
        component: ExpensesReport,
    },
]

export default function Reports() {
    const [activeTab, setActiveTab] = useState('stock')

    const active =
        tabs.find((tab) => tab.key === activeTab) || tabs[0]

    const ActiveReport = active.component

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Reports
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Stock, factories, sales, customers and expenses reports in one place.
                </p>
            </div>


            <div className="flex flex-wrap gap-2 rounded-xl border border-gray-100 bg-white p-2 shadow-sm">

                {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = tab.key === activeTab

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            <Icon size={16} />

                            {tab.label}
                        </button>
                    )
                })}

            </div>


            <ActiveReport />

        </div>
    )
}
