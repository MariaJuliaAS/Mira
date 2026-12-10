import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  HomeRedirect,
  PrivateRoute,
  PublicOnlyRoute,
} from '@/features/auth/components/RouteGuards'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { OnboardingPage } from '@/features/onboarding/pages/OnboardingPage'

export const router = createBrowserRouter([
  // Rotas públicas (acessíveis apenas sem login)
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <RegisterPage /> },
    ],
  },

  // Rotas privadas (exigem autenticação — novas telas entram aqui)
  {
    element: <PrivateRoute />,
    children: [
      { path: '/', element: <HomeRedirect /> },
      { path: '/onboarding', element: <OnboardingPage /> },
      { path: '/dashboard', element: <DashboardPage /> },
    ],
  },

  // Qualquer outra URL cai em / (que redireciona para /login se não autenticado)
  { path: '*', element: <Navigate to="/" replace /> },
])
