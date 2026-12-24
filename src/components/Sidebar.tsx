import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Bookmark,
  Calendar,
  ChartLine,
  LayoutGrid,
  Library,
  LogOut,
  Menu,
  Target,
  Timer,
  X,
} from 'lucide-react'
import { cn } from 'cn'
import { MiraLogo } from '@/components/MiraLogo'
import { UserAvatar } from '@/components/UserAvatar'
import { useAuth } from '@/features/auth/context/AuthContext'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid },
  { label: 'Objetivos', to: '/objetivos', icon: Target },
  { label: 'Cursos', to: '/cursos', icon: Bookmark },
  { label: 'Biblioteca', to: '/biblioteca', icon: Library },
  { label: 'Planejamento', to: '/planejamento', icon: Calendar },
  { label: 'Sessões', to: '/sessoes', icon: Timer },
  { label: 'Progresso', to: '/progresso', icon: ChartLine },
] as const

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, signOut } = useAuth()
  const displayName = profile?.full_name?.trim() || 'Estudante'

  return (
    <div className="flex h-full flex-col justify-between bg-cream px-5 pt-8 pb-6">
      <div className="flex flex-col gap-7">
        <div className="px-2">
          <MiraLogo variant="circle" />
        </div>

        <nav aria-label="Navegação principal" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-sm leading-[18px] transition-colors',
                  isActive
                    ? 'bg-primary font-semibold text-foreground'
                    : 'font-medium text-ink-muted hover:bg-sand-100/80 hover:text-foreground',
                )
              }
            >
              <Icon className="size-[18px] shrink-0 stroke-[1.9]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            void signOut()
          }}
          className="flex h-[38px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-sm leading-[18px] font-medium text-danger transition-colors hover:bg-danger-bg/60"
        >
          <LogOut className="size-[17px] shrink-0 stroke-[1.9]" />
          <span>Sair da conta</span>
        </button>

        <div className="border-t border-line pt-3">
          <NavLink
            to="/perfil"
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors',
                isActive
                  ? 'bg-primary text-foreground'
                  : 'hover:bg-sand-100/80',
              )
            }
          >
            <UserAvatar
              name={displayName}
              avatarPath={profile?.avatar_path}
              size="sm"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm leading-[18px] font-semibold text-foreground">
                {displayName}
              </span>
              <span className="block truncate text-xs leading-4 text-ink-muted">
                Perfil e configurações
              </span>
            </span>
          </NavLink>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-line lg:block">
        <SidebarContent />
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-cream px-5 py-3.5 lg:hidden">
        <MiraLogo variant="circle" />
        <button
          type="button"
          aria-label="Abrir menu"
          onClick={() => setMobileOpen(true)}
          className="flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-foreground transition-colors hover:bg-sand-100"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-foreground/25 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-line bg-cream shadow-modal">
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMobileOpen(false)}
              className="absolute top-6 right-4 flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted hover:bg-sand-100 hover:text-foreground"
            >
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </>
  )
}
