import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/Sidebar'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 bg-white">
        <Outlet />
      </main>
    </div>
  )
}
