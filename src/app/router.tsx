import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  HomeRedirect,
  OnboardingOnlyRoute,
  PrivateRoute,
  PublicOnlyRoute,
} from './guards'
import { AppLayout } from './layouts/AppLayout'
import { AuthCallbackPage } from '@/features/auth/pages/AuthCallbackPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage'
import { CourseDetailPage } from '@/features/courses/pages/CourseDetailPage'
import { CourseFormPage } from '@/features/courses/pages/CourseFormPage'
import { CoursesPage } from '@/features/courses/pages/CoursesPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { GoalDetailPage } from '@/features/goals/pages/GoalDetailPage'
import { GoalsPage } from '@/features/goals/pages/GoalsPage'
import { BookDetailPage } from '@/features/library/pages/BookDetailPage'
import { LibraryPage } from '@/features/library/pages/LibraryPage'
import { OnboardingPage } from '@/features/onboarding/pages/OnboardingPage'
import { PlanningPage } from '@/features/planning/pages/PlanningPage'
import { ProfileSettingsPage } from '@/features/profile/pages/ProfileSettingsPage'
import { ProgressPage } from '@/features/progress/pages/ProgressPage'
import { SessionDetailPage } from '@/features/sessions/pages/SessionDetailPage'
import { SessionsPage } from '@/features/sessions/pages/SessionsPage'
import { StudySessionTimerPage } from '@/features/sessions/pages/StudySessionTimerPage'

export const router = createBrowserRouter([
  // Rotas públicas (acessíveis apenas sem login)
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <RegisterPage /> },
      { path: '/verificar-email', element: <VerifyEmailPage /> },
    ],
  },

  // Callback de verificação de e-mail / autenticação
  { path: '/auth/callback', element: <AuthCallbackPage /> },

  // Rotas privadas (exigem autenticação — novas telas entram aqui)
  {
    element: <PrivateRoute />,
    children: [
      { path: '/', element: <HomeRedirect /> },
      {
        element: <OnboardingOnlyRoute />,
        children: [{ path: '/onboarding', element: <OnboardingPage /> }],
      },
      { path: '/sessoes/nova', element: <StudySessionTimerPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/objetivos', element: <GoalsPage /> },
          { path: '/objetivos/:goalId', element: <GoalDetailPage /> },
          { path: '/cursos', element: <CoursesPage /> },
          { path: '/cursos/novo', element: <CourseFormPage /> },
          { path: '/cursos/:courseId', element: <CourseDetailPage /> },
          { path: '/cursos/:courseId/editar', element: <CourseFormPage /> },
          { path: '/biblioteca', element: <LibraryPage /> },
          { path: '/biblioteca/:bookId', element: <BookDetailPage /> },
          { path: '/planejamento', element: <PlanningPage /> },
          { path: '/sessoes', element: <SessionsPage /> },
          { path: '/sessoes/:sessionId', element: <SessionDetailPage /> },
          { path: '/progresso', element: <ProgressPage /> },
          { path: '/perfil', element: <ProfileSettingsPage /> },
        ],
      },
    ],
  },

  // Qualquer outra URL cai em / (que redireciona para /login se não autenticado)
  { path: '*', element: <Navigate to="/" replace /> },
])
