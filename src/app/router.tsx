import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  HomeRedirect,
  OnboardingOnlyRoute,
  PrivateRoute,
  PublicOnlyRoute,
} from './guards'
import { AppLayout } from './layouts/AppLayout'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { GoalDetailPage } from '@/features/goals/pages/GoalDetailPage'
import { GoalsPage } from '@/features/goals/pages/GoalsPage'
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
      {
        element: <OnboardingOnlyRoute />,
        children: [{ path: '/onboarding', element: <OnboardingPage /> }],
      },
      { path: '/dashboard', element: <DashboardPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/objetivos', element: <GoalsPage /> },
          { path: '/objetivos/:goalId', element: <GoalDetailPage /> },
        ],
      },
    ],
  },

  // Qualquer outra URL cai em / (que redireciona para /login se não autenticado)
  { path: '*', element: <Navigate to="/" replace /> },
])
