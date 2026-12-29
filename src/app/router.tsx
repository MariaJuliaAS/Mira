/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  HomeRedirect,
  OnboardingOnlyRoute,
  PrivateRoute,
  PublicOnlyRoute,
} from './guards'
import { AppLayout } from './layouts/AppLayout'
import { PageLoadingFallback } from './PageLoadingFallback'
import { RouteMetadataLayout } from './RouteMetadata'

const AuthCallbackPage = lazy(() =>
  import('@/features/auth/pages/AuthCallbackPage').then((m) => ({
    default: m.AuthCallbackPage,
  })),
)
const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((m) => ({
    default: m.LoginPage,
  })),
)
const RegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  })),
)
const VerifyEmailPage = lazy(() =>
  import('@/features/auth/pages/VerifyEmailPage').then((m) => ({
    default: m.VerifyEmailPage,
  })),
)
const CourseDetailPage = lazy(() =>
  import('@/features/courses/pages/CourseDetailPage').then((m) => ({
    default: m.CourseDetailPage,
  })),
)
const CourseFormPage = lazy(() =>
  import('@/features/courses/pages/CourseFormPage').then((m) => ({
    default: m.CourseFormPage,
  })),
)
const CoursesPage = lazy(() =>
  import('@/features/courses/pages/CoursesPage').then((m) => ({
    default: m.CoursesPage,
  })),
)
const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  })),
)
const GoalDetailPage = lazy(() =>
  import('@/features/goals/pages/GoalDetailPage').then((m) => ({
    default: m.GoalDetailPage,
  })),
)
const GoalsPage = lazy(() =>
  import('@/features/goals/pages/GoalsPage').then((m) => ({
    default: m.GoalsPage,
  })),
)
const BookDetailPage = lazy(() =>
  import('@/features/library/pages/BookDetailPage').then((m) => ({
    default: m.BookDetailPage,
  })),
)
const LibraryPage = lazy(() =>
  import('@/features/library/pages/LibraryPage').then((m) => ({
    default: m.LibraryPage,
  })),
)
const OnboardingPage = lazy(() =>
  import('@/features/onboarding/pages/OnboardingPage').then((m) => ({
    default: m.OnboardingPage,
  })),
)
const PlanningPage = lazy(() =>
  import('@/features/planning/pages/PlanningPage').then((m) => ({
    default: m.PlanningPage,
  })),
)
const ProfileSettingsPage = lazy(() =>
  import('@/features/profile/pages/ProfileSettingsPage').then((m) => ({
    default: m.ProfileSettingsPage,
  })),
)
const ProgressPage = lazy(() =>
  import('@/features/progress/pages/ProgressPage').then((m) => ({
    default: m.ProgressPage,
  })),
)
const SessionDetailPage = lazy(() =>
  import('@/features/sessions/pages/SessionDetailPage').then((m) => ({
    default: m.SessionDetailPage,
  })),
)
const SessionsPage = lazy(() =>
  import('@/features/sessions/pages/SessionsPage').then((m) => ({
    default: m.SessionsPage,
  })),
)
const StudySessionTimerPage = lazy(() =>
  import('@/features/sessions/pages/StudySessionTimerPage').then((m) => ({
    default: m.StudySessionTimerPage,
  })),
)

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<PageLoadingFallback />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <RouteMetadataLayout />,
    children: [
      // Rotas públicas (acessíveis apenas sem login)
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: '/login', element: withSuspense(<LoginPage />) },
          { path: '/signup', element: withSuspense(<RegisterPage />) },
          { path: '/verificar-email', element: withSuspense(<VerifyEmailPage />) },
        ],
      },

      // Callback de verificação de e-mail / autenticação
      { path: '/auth/callback', element: withSuspense(<AuthCallbackPage />) },

      // Rotas privadas (exigem autenticação — novas telas entram aqui)
      {
        element: <PrivateRoute />,
        children: [
          { path: '/', element: <HomeRedirect /> },
          {
            element: <OnboardingOnlyRoute />,
            children: [
              { path: '/onboarding', element: withSuspense(<OnboardingPage />) },
            ],
          },
          {
            path: '/sessoes/nova',
            element: withSuspense(<StudySessionTimerPage />),
          },
          {
            element: <AppLayout />,
            children: [
              { path: '/dashboard', element: withSuspense(<DashboardPage />) },
              { path: '/objetivos', element: withSuspense(<GoalsPage />) },
              {
                path: '/objetivos/:goalId',
                element: withSuspense(<GoalDetailPage />),
              },
              { path: '/cursos', element: withSuspense(<CoursesPage />) },
              {
                path: '/cursos/novo',
                element: withSuspense(<CourseFormPage />),
              },
              {
                path: '/cursos/:courseId',
                element: withSuspense(<CourseDetailPage />),
              },
              {
                path: '/cursos/:courseId/editar',
                element: withSuspense(<CourseFormPage />),
              },
              { path: '/biblioteca', element: withSuspense(<LibraryPage />) },
              {
                path: '/biblioteca/:bookId',
                element: withSuspense(<BookDetailPage />),
              },
              { path: '/planejamento', element: withSuspense(<PlanningPage />) },
              { path: '/sessoes', element: withSuspense(<SessionsPage />) },
              {
                path: '/sessoes/:sessionId',
                element: withSuspense(<SessionDetailPage />),
              },
              { path: '/progresso', element: withSuspense(<ProgressPage />) },
              { path: '/perfil', element: withSuspense(<ProfileSettingsPage />) },
            ],
          },
        ],
      },

      // Qualquer outra URL cai em / (que redireciona para /login se não autenticado)
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
