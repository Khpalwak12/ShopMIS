import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'

export default function MainLayout() {

    const [open, setOpen] = useState(false)

    return (
        <div className="min-h-screen bg-slate-100/80">

            <Sidebar
                open={open}
                setOpen={setOpen}
            />

            <div className="min-h-screen lg:ml-64">

                <Topbar
                    setOpen={setOpen}
                />

                <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">

                    <Outlet />

                </main>

            </div>

        </div>
    )
}
