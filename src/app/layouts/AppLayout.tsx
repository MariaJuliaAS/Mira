import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/Sidebar'
import { FloatingAudioControls } from '@/features/sessions/components/FloatingAudioControls'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 bg-white">
        <Outlet />
      </main>
      <FloatingAudioControls />
    </div>
  )
}
