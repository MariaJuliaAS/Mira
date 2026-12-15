import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { MiraLogo } from '@/components/MiraLogo'
import { useAuth } from '@/features/auth/context/AuthContext'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-butter-100">
      <MiraLogo />
      <p className="text-sm text-muted-foreground">Carregando...</p>
    </div>
  )
}

/**
 * Permite acesso apenas a usuários NÃO autenticados (login e cadastro).
 * Se já houver sessão ativa, redireciona para a rota inicial privada.
 */
export function PublicOnlyRoute() {
  const { session, isLoading } = useAuth()

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (session) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

/**
 * Protege todas as rotas privadas da aplicação (onboarding, dashboard e futuras telas).
 * Sem sessão ativa, redireciona para /login preservando a rota tentada em state.
 */
export function PrivateRoute() {
  const { session, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

/**
 * Permite acesso à rota /onboarding apenas enquanto o usuário ainda não concluiu o onboarding.
 * Se onboarding_completed_at já estiver preenchido, redireciona para /dashboard.
 */
export function OnboardingOnlyRoute() {
  const { profile, isLoading } = useAuth()

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (profile?.onboarding_completed_at) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

/**
 * Rota inicial autenticada (/): decide entre /onboarding e /dashboard
 * conforme profiles.onboarding_completed_at.
 */
export function HomeRedirect() {
  const { profile, isLoading } = useAuth()

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (!profile?.onboarding_completed_at) {
    return <Navigate to="/onboarding" replace />
  }

  return <Navigate to="/dashboard" replace />
}
