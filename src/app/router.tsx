import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  HomeRedirect,
  OnboardingOnlyRoute,
  PrivateRoute,
  PublicOnlyRoute,
} from './guards'
import { AppLayout } from './layouts/AppLayout'
import { PageLoadingFallback } from './PageLoadingFallback'
import { RouteMetadataLayout, type RouteMeta } from './RouteMetadata'

function lazyPage<K extends string>(
  loader: () => Promise<Record<K, ComponentType>>,
  name: K,
) {
  const Page = lazy(() =>
    loader().then((m) => ({ default: m[name] as ComponentType })),
  )
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Page />
    </Suspense>
  )
}

const meta = (data: RouteMeta): RouteMeta => data

export const router = createBrowserRouter([
  {
    element: <RouteMetadataLayout />,
    children: [
      // Rotas públicas (acessíveis apenas sem login)
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: '/login',
            element: lazyPage(
              () => import('@/features/auth/pages/LoginPage'),
              'LoginPage',
            ),
            handle: meta({
              title: 'Entrar',
              description:
                'Acesse sua conta na Mira para acompanhar objetivos, cursos, leituras e sessões de estudo.',
              robots: 'index, follow',
            }),
          },
          {
            path: '/signup',
            element: lazyPage(
              () => import('@/features/auth/pages/RegisterPage'),
              'RegisterPage',
            ),
            handle: meta({
              title: 'Criar conta',
              description:
                'Crie sua conta gratuita na Mira e organize seus estudos com consistência.',
              robots: 'index, follow',
            }),
          },
          {
            path: '/verificar-email',
            element: lazyPage(
              () => import('@/features/auth/pages/VerifyEmailPage'),
              'VerifyEmailPage',
            ),
            handle: meta({ title: 'Verificação de e-mail' }),
          },
        ],
      },

      // Callback de verificação de e-mail / autenticação
      {
        path: '/auth/callback',
        element: lazyPage(
          () => import('@/features/auth/pages/AuthCallbackPage'),
          'AuthCallbackPage',
        ),
        handle: meta({ title: 'Verificação de e-mail' }),
      },

      // Rotas privadas (exigem autenticação — novas telas entram aqui)
      {
        element: <PrivateRoute />,
        children: [
          { path: '/', element: <HomeRedirect /> },
          {
            element: <OnboardingOnlyRoute />,
            children: [
              {
                path: '/onboarding',
                element: lazyPage(
                  () => import('@/features/onboarding/pages/OnboardingPage'),
                  'OnboardingPage',
                ),
                handle: meta({ title: 'Primeiros passos' }),
              },
            ],
          },
          {
            path: '/sessoes/nova',
            element: lazyPage(
              () => import('@/features/sessions/pages/StudySessionTimerPage'),
              'StudySessionTimerPage',
            ),
            handle: meta({ title: 'Sessão de estudos' }),
          },
          {
            element: <AppLayout />,
            children: [
              {
                path: '/dashboard',
                element: lazyPage(
                  () => import('@/features/dashboard/pages/DashboardPage'),
                  'DashboardPage',
                ),
                handle: meta({ title: 'Dashboard' }),
              },
              {
                path: '/objetivos',
                element: lazyPage(
                  () => import('@/features/goals/pages/GoalsPage'),
                  'GoalsPage',
                ),
                handle: meta({ title: 'Objetivos' }),
              },
              {
                path: '/objetivos/:goalId',
                element: lazyPage(
                  () => import('@/features/goals/pages/GoalDetailPage'),
                  'GoalDetailPage',
                ),
                handle: meta({ title: 'Objetivos' }),
              },
              {
                path: '/cursos',
                element: lazyPage(
                  () => import('@/features/courses/pages/CoursesPage'),
                  'CoursesPage',
                ),
                handle: meta({ title: 'Cursos' }),
              },
              {
                path: '/cursos/novo',
                element: lazyPage(
                  () => import('@/features/courses/pages/CourseFormPage'),
                  'CourseFormPage',
                ),
                handle: meta({ title: 'Cursos' }),
              },
              {
                path: '/cursos/:courseId',
                element: lazyPage(
                  () => import('@/features/courses/pages/CourseDetailPage'),
                  'CourseDetailPage',
                ),
                handle: meta({ title: 'Cursos' }),
              },
              {
                path: '/cursos/:courseId/editar',
                element: lazyPage(
                  () => import('@/features/courses/pages/CourseFormPage'),
                  'CourseFormPage',
                ),
                handle: meta({ title: 'Cursos' }),
              },
              {
                path: '/biblioteca',
                element: lazyPage(
                  () => import('@/features/library/pages/LibraryPage'),
                  'LibraryPage',
                ),
                handle: meta({ title: 'Biblioteca' }),
              },
              {
                path: '/biblioteca/:bookId',
                element: lazyPage(
                  () => import('@/features/library/pages/BookDetailPage'),
                  'BookDetailPage',
                ),
                handle: meta({ title: 'Biblioteca' }),
              },
              {
                path: '/planejamento',
                element: lazyPage(
                  () => import('@/features/planning/pages/PlanningPage'),
                  'PlanningPage',
                ),
                handle: meta({ title: 'Planejamento' }),
              },
              {
                path: '/sessoes',
                element: lazyPage(
                  () => import('@/features/sessions/pages/SessionsPage'),
                  'SessionsPage',
                ),
                handle: meta({ title: 'Sessões' }),
              },
              {
                path: '/sessoes/:sessionId',
                element: lazyPage(
                  () => import('@/features/sessions/pages/SessionDetailPage'),
                  'SessionDetailPage',
                ),
                handle: meta({ title: 'Sessões' }),
              },
              {
                path: '/progresso',
                element: lazyPage(
                  () => import('@/features/progress/pages/ProgressPage'),
                  'ProgressPage',
                ),
                handle: meta({ title: 'Progresso' }),
              },
              {
                path: '/perfil',
                element: lazyPage(
                  () => import('@/features/profile/pages/ProfileSettingsPage'),
                  'ProfileSettingsPage',
                ),
                handle: meta({ title: 'Perfil' }),
              },
            ],
          },
        ],
      },

      // Qualquer outra URL cai em / (que redireciona para /login se não autenticado)
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
