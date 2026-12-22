# Exports

A Mira é uma aplicação SPA client-side; ela não expõe rotas HTTP de servidor, gRPC, eventos publicados ou comandos CLI. Sua superfície pública consiste nas rotas de UI definidas em `src/app/router.tsx`.

## UI routes
| Path | Screen | Guard / Auth |
|---|---|---|
| `/login` | `LoginPage` — autenticação de usuários existentes | `PublicOnlyRoute` (somente sem sessão; redireciona autenticados para `/`) |
| `/signup` | `RegisterPage` — cadastro de nova conta | `PublicOnlyRoute` (somente sem sessão; redireciona autenticados para `/`) |
| `/` | `HomeRedirect` — redireciona para `/onboarding` ou `/dashboard` conforme `profiles.onboarding_completed_at` | `PrivateRoute` (autenticado) |
| `/onboarding` | `OnboardingPage` — fluxo de configuração inicial em 3 etapas | `PrivateRoute` + `OnboardingOnlyRoute` (bloqueado após conclusão do onboarding) |
| `/dashboard` | `DashboardPage` — tela inicial provisória do painel | `PrivateRoute` (autenticado) |
| `/objetivos` | `GoalsPage` — listagem e criação de objetivos (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/objetivos/:goalId` | `GoalDetailPage` — detalhes, edição, arquivamento, exclusão e cursos vinculados ao objetivo | `PrivateRoute` (autenticado) |
| `/cursos` | `CoursesPage` — listagem e ordenação de cursos (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/cursos/novo` | `CourseFormPage` — criação de novo curso | `PrivateRoute` (autenticado) |
| `/cursos/:courseId` | `CourseDetailPage` — detalhes, progresso de aulas e exclusão do curso | `PrivateRoute` (autenticado) |
| `/cursos/:courseId/editar` | `CourseFormPage` — edição de curso existente | `PrivateRoute` (autenticado) |
| `*` | Fallback — redireciona para `/` (`Navigate to="/" replace`) | — |

> Nota: `src/components/Sidebar.tsx` também exibe links de navegação para `/planejamento`, `/sessoes` e `/progresso`, que ainda não possuem rotas registradas em `src/app/router.tsx` (atualmente caem no fallback `*` → `/`).
