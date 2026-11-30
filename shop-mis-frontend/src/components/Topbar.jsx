import { Menu, Bell } from 'lucide-react'

export default function Topbar({ setOpen }) {
    return (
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

            <div className="flex items-center gap-4">

                <button className="relative text-slate-500 hover:text-slate-800">
                    <Bell size={21} />

                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                <div className="flex items-center gap-3">

                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold">
                        A
                    </div>

                    <div className="hidden sm:block">
                        <p className="text-sm font-medium text-slate-800">
                            Admin
                        </p>

                        <p className="text-xs text-slate-400">
                            Administrator
                        </p>
                    </div>

                </div>

            </div>

        </header>
    )
}