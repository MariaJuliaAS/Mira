# Exports

A Mira é uma aplicação SPA client-side com uma Edge Function auxiliar no Supabase para exclusão permanente de conta. Sua superfície pública consiste nas rotas de UI definidas em `src/app/router.tsx` e no endpoint HTTP da Edge Function em `supabase/functions/delete-account/index.ts`.

## UI routes
| Path | Screen | Guard / Auth |
|---|---|---|
| `/login` | `LoginPage` — autenticação de usuários existentes | `PublicOnlyRoute` (somente sem sessão; redireciona autenticados para `/`) |
| `/signup` | `RegisterPage` — cadastro de nova conta | `PublicOnlyRoute` (somente sem sessão; redireciona autenticados para `/`) |
| `/verificar-email` | `VerifyEmailPage` — tela pós-cadastro de confirmação de e-mail com reenvio (cooldown de 60 s) e troca de endereço | `PublicOnlyRoute` (somente sem sessão; redireciona autenticados para `/`) |
| `/auth/callback` | `AuthCallbackPage` — processa o link de confirmação de e-mail (`verifyOtp` / sessão URL), exibe erros/expiração e redireciona para `/` | Pública (sem guard) |
| `/` | `HomeRedirect` — redireciona para `/onboarding` ou `/dashboard` conforme `profiles.onboarding_completed_at` | `PrivateRoute` (autenticado) |
| `/onboarding` | `OnboardingPage` — fluxo de configuração inicial em 3 etapas | `PrivateRoute` + `OnboardingOnlyRoute` (bloqueado após conclusão do onboarding) |
| `/dashboard` | `DashboardPage` — painel principal com ações rápidas, planejamento do dia, Cantinho da Vergonha, cursos em andamento, livros em leitura, resumo semanal e consistência (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/sessoes/nova` | `StudySessionTimerPage` — cronômetro em modo foco (pronta, em andamento, pausada) e finalização de sessão | `PrivateRoute` (autenticado) |
| `/objetivos` | `GoalsPage` — listagem e criação de objetivos (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/objetivos/:goalId` | `GoalDetailPage` — detalhes, edição, arquivamento, exclusão e cursos vinculados ao objetivo | `PrivateRoute` (autenticado) |
| `/cursos` | `CoursesPage` — listagem e ordenação de cursos (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/cursos/novo` | `CourseFormPage` — criação de novo curso | `PrivateRoute` (autenticado) |
| `/cursos/:courseId` | `CourseDetailPage` — detalhes, progresso de aulas e exclusão do curso | `PrivateRoute` (autenticado) |
| `/cursos/:courseId/editar` | `CourseFormPage` — edição de curso existente | `PrivateRoute` (autenticado) |
| `/biblioteca` | `LibraryPage` — listagem em estantes (`Lendo`, `Quero ler`, `Já li`), busca e filtros da biblioteca (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/biblioteca/:bookId` | `BookDetailPage` — detalhes, progresso de páginas, avaliação, anotações e ações do livro (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/planejamento` | `PlanningPage` — planejamento semanal e em lista de atividades de estudo (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/sessoes` | `SessionsPage` — resumo, filtros e histórico de sessões de estudo (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/sessoes/:sessionId` | `SessionDetailPage` — detalhes da sessão, impacto nos indicadores semanais, edição e exclusão (dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/progresso` | `ProgressPage` — painel de progresso com abas Consistência e evolução e Desempenho e relatórios (`?aba=relatorios`, dentro de `AppLayout`) | `PrivateRoute` (autenticado) |
| `/perfil` | `ProfileSettingsPage` — tela única de Perfil e configurações (card de resumo de estudos, foto de perfil, informações pessoais, metas de estudo, seção de Aparência para modo claro/escuro e exclusão permanente de conta, dentro de `AppLayout`; também há atalho rápido de tema na `Sidebar`) | `PrivateRoute` (autenticado) |
| `*` | Fallback — redireciona para `/` (`Navigate to="/" replace`) | — |

## Edge Functions
| Method | Path | Purpose | Auth |
|---|---|---|---|
| `POST` | `/functions/v1/delete-account` | Valida senha atual e exclui permanentemente arquivos do Storage (`avatars`, `course-covers`, `book-covers`), dados do usuário no Postgres e registro em `auth.users` (`supabase/functions/delete-account/index.ts`) | Bearer JWT + senha atual no corpo JSON (`{ password }`) |
