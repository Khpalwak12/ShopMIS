import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'

export default function MainLayout() {

    const [open, setOpen] = useState(false)

    return (
        <div className="min-h-screen bg-slate-50">

            <Sidebar
                open={open}
                setOpen={setOpen}
            />

            <div className="lg:ml-64">

                <Topbar
                    setOpen={setOpen}
                />

                <main className="p-4 sm:p-6">

                    <Outlet />

                </main>

            </div>

        </div>
    )
}