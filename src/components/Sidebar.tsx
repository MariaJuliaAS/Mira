import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Bookmark,
  Calendar,
  ChartLine,
  ChevronRight,
  LayoutGrid,
  Library,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Target,
  Timer,
  X,
} from 'lucide-react'
import { cn } from 'cn'
import logoMark from '@/assets/logo/logo.png'
import logoFull from '@/assets/logo/logo-mira-direita.png'
import { UserAvatar } from '@/components/UserAvatar'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useTheme } from '@/features/theme/context'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid },
  { label: 'Objetivos', to: '/objetivos', icon: Target },
  { label: 'Cursos', to: '/cursos', icon: Bookmark },
  { label: 'Biblioteca', to: '/biblioteca', icon: Library },
  { label: 'Planejamento', to: '/planejamento', icon: Calendar },
  { label: 'Sessões', to: '/sessoes', icon: Timer },
  { label: 'Progresso', to: '/progresso', icon: ChartLine },
] as const

interface SidebarContentProps {
  collapsed?: boolean
  isPinned?: boolean
  onTogglePin?: () => void
  onNavigate?: () => void
}

function SidebarContent({
  collapsed = false,
  isPinned = false,
  onTogglePin,
  onNavigate,
}: SidebarContentProps) {
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const displayName = profile?.full_name?.trim() || 'Estudante'
  const isDark = theme === 'dark'
  const themeLabel = isDark ? 'Modo claro' : 'Modo escuro'
  const themeAriaLabel = isDark
    ? 'Alternar para modo claro'
    : 'Alternar para modo escuro'

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden bg-cream px-4 pt-7 pb-6">
      <div className="flex flex-col gap-7">
        <div className="flex h-11 items-center justify-between gap-2">
          {collapsed ? (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center">
              <img
                src={logoMark}
                alt="Mira"
                width={36}
                height={36}
                className="size-9 object-contain dark:invert dark:hue-rotate-180"
              />
            </div>
          ) : (
            <div className="flex h-11 shrink-0 items-center pl-1">
              <img
                src={logoFull}
                alt="Mira"
                width={108}
                height={36}
                className="h-9 w-auto object-contain dark:invert dark:hue-rotate-180"
              />
            </div>
          )}

          {!collapsed && onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={isPinned ? 'Recolher menu' : 'Fixar menu aberto'}
              title={isPinned ? 'Recolher menu' : 'Fixar menu aberto'}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-sand-100/80 hover:text-foreground"
            >
              {isPinned ? (
                <PanelLeftClose className="size-[18px] stroke-[1.9]" />
              ) : (
                <PanelLeftOpen className="size-[18px] stroke-[1.9]" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Navegação principal" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              aria-label={label}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex h-[42px] items-center gap-3 overflow-hidden rounded-[10px] px-[13px] text-sm leading-[18px] whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-primary font-semibold text-foreground'
                    : 'font-medium text-ink-muted hover:bg-sand-100/80 hover:text-foreground',
                )
              }
            >
              <Icon className="size-[18px] shrink-0 stroke-[1.9]" />
              <span
                className={cn(
                  'transition-opacity duration-150',
                  collapsed ? 'w-0 overflow-hidden opacity-0' : 'opacity-100',
                )}
              >
                {label}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          aria-label={themeAriaLabel}
          title={themeAriaLabel}
          onClick={toggleTheme}
          className="flex h-[38px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[10px] px-[13px] text-sm leading-[18px] font-medium whitespace-nowrap text-ink-muted transition-colors hover:bg-sand-100/80 hover:text-foreground"
        >
          {isDark ? (
            <Sun className="size-[17px] shrink-0 stroke-[1.9]" />
          ) : (
            <Moon className="size-[17px] shrink-0 stroke-[1.9]" />
          )}
          <span
            className={cn(
              'transition-opacity duration-150',
              collapsed ? 'w-0 overflow-hidden opacity-0' : 'opacity-100',
            )}
          >
            {themeLabel}
          </span>
        </button>

        <button
          type="button"
          aria-label="Sair da conta"
          title={collapsed ? 'Sair da conta' : undefined}
          onClick={() => {
            onNavigate?.()
            void signOut()
          }}
          className="flex h-[38px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[10px] px-[13px] text-sm leading-[18px] font-medium whitespace-nowrap text-danger transition-colors hover:bg-danger-bg/60"
        >
          <LogOut className="size-[17px] shrink-0 stroke-[1.9]" />
          <span
            className={cn(
              'transition-opacity duration-150',
              collapsed ? 'w-0 overflow-hidden opacity-0' : 'opacity-100',
            )}
          >
            Sair da conta
          </span>
        </button>

        <div className="border-t border-line pt-3">
          <NavLink
            to="/perfil"
            onClick={onNavigate}
            aria-label={displayName}
            title={collapsed ? `${displayName} — Perfil e configurações` : undefined}
            className={({ isActive }) =>
              cn(
                'flex w-full items-center gap-3 overflow-hidden rounded-[12px] px-1 py-1.5 text-left whitespace-nowrap transition-colors',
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
            <span
              className={cn(
                'min-w-0 transition-opacity duration-150',
                collapsed ? 'w-0 overflow-hidden opacity-0' : 'opacity-100',
              )}
            >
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
  const [isPinned, setIsPinned] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const suppressHoverUntilLeaveRef = useRef(false)
  const hoverTimerRef = useRef<number | null>(null)

  const isExpanded = isPinned || isHovered

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
  }

  useEffect(() => clearHoverTimer, [])

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  const handleMouseEnter = () => {
    if (isPinned || suppressHoverUntilLeaveRef.current) return
    clearHoverTimer()
    hoverTimerRef.current = window.setTimeout(() => {
      setIsHovered(true)
    }, 80)
  }

  const handleMouseLeave = () => {
    suppressHoverUntilLeaveRef.current = false
    if (isPinned) return
    clearHoverTimer()
    hoverTimerRef.current = window.setTimeout(() => {
      setIsHovered(false)
    }, 120)
  }

  const handleTogglePin = () => {
    clearHoverTimer()
    if (isPinned) {
      setIsPinned(false)
      setIsHovered(false)
      suppressHoverUntilLeaveRef.current = true
    } else {
      setIsPinned(true)
    }
  }

  return (
    <>
      <div
        className={cn(
          'relative hidden shrink-0 transition-[width] duration-200 ease-out lg:block',
          isPinned ? 'w-[248px]' : 'w-[76px]',
        )}
      >
        <aside
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={cn(
            'fixed top-0 left-0 z-30 h-screen border-r border-line bg-cream transition-[width,box-shadow] duration-200 ease-out',
            isExpanded ? 'w-[248px]' : 'w-[76px]',
            isHovered && !isPinned && 'shadow-float',
          )}
        >
          {!isExpanded && (
            <button
              type="button"
              onClick={handleTogglePin}
              aria-label="Abrir menu"
              title="Abrir menu"
              className="absolute top-9 -right-3 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink-muted shadow-xs transition-colors hover:border-border-strong hover:text-foreground"
            >
              <ChevronRight className="size-3.5" />
            </button>
          )}

          <SidebarContent
            collapsed={!isExpanded}
            isPinned={isPinned}
            onTogglePin={handleTogglePin}
            onNavigate={() => {
              if (!isPinned) {
                clearHoverTimer()
                setIsHovered(false)
              }
            }}
          />
        </aside>
      </div>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-cream px-5 py-3.5 lg:hidden">
        <img
          src={logoFull}
          alt="Mira"
          width={108}
          height={36}
          loading="lazy"
          className="h-9 w-auto shrink-0 object-contain dark:invert dark:hue-rotate-180"
        />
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
