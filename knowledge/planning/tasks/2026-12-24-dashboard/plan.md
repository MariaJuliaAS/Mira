# Plan: Dashboard

> Written by `prj-design` (or `prj-bugfix` for a bug), approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `done` · PRD: `prd.md` · Date: 2026-12-24

## Goal

Substituir a tela provisória `/dashboard` pelo Dashboard completo do Paper (`Mira v2 · Dashboard · Desktop`), agregando dados das tabelas existentes (`activities`, `courses`, `books`, `goals`, `study_sessions`, `study_goal_history`) sem criar tabelas novas e mantendo consistência exata com `/progresso`.

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/exports.md § UI routes` | `/dashboard` protegida por `PrivateRoute` | yes: `src/app/router.tsx:45` (atualmente fora de `AppLayout`; será movida para dentro de `AppLayout`) |
| `knowledge/architecture/data.md § Models / Entities` | Entidades `activities`, `courses`, `books`, `goals`, `study_sessions`, `study_goal_history` com soft delete (`deleted_at IS NULL`) | yes: `src/features/planning/api.ts:81`, `src/features/courses/api.ts:82`, `src/features/library/api.ts:120`, `src/features/goals/api.ts:40`, `src/features/progress/api.ts:45` |
| `knowledge/architecture/data.md § StudySession` | Sessão ativa única (`in_progress` ou `paused`) consultável via API | yes: `src/features/sessions/api.ts:110` (`getActiveStudySession`) |
| `knowledge/architecture/data.md § Database RPCs` | Reagendamento via `reschedule_activity` e atualização de status em `activities` | yes: `src/features/planning/api.ts:178` (`updateActivityStatus`), `src/features/planning/api.ts:198` (`rescheduleActivity`) |
| `knowledge/glossary/terms.md § Progress` | Semanas Domingo–Sábado e cálculo de sequência em `/progresso` | yes: `src/features/progress/utils/progress.ts:59` (`getSundayWeekBounds`), `:89-142` (`computeStreaks` em dias); `src/features/progress/components/ConsistencyTab.tsx:73-84` (exibe "dias") |
| `knowledge/architecture/exports.md § UI routes` | Sidebar já possui item Dashboard (`/dashboard`) | yes: `src/components/Sidebar.tsx:21` |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Node.js / npm runtime | `node -v; npm -v` | holds: `v22.14.0` / `10.9.2` | none |
| Build (`tsc -b && vite build`) | `npm run build` | holds: exit 0 em 1.70s | none |
| Lint (`eslint .`) | `npm run lint` | false: 3 erros e 3 warnings pré-existentes fora do Dashboard (`src/components/ui/button.tsx:57`, `src/features/auth/context/AuthContext.tsx:66,120`, `RegisterForm.tsx`, `CreateGoalModal.tsx`, `EditGoalModal.tsx`) | Validar novos arquivos com `npx eslint src/features/dashboard src/app/router.tsx src/features/progress/utils/progress.ts` (0 erros, 0 warnings) |
| Modais de criação/reagendamento reutilizáveis | Leitura de `ActivityFormModal.tsx`, `RescheduleActivityModal.tsx`, `BookFormModal.tsx`, `CreateGoalModal.tsx` | holds: todos aceitam `open`/`onClose`/`onSaved`(`onCreated`/`onUpdated`) e salvam direto no Supabase | Montar `BookFormModal` condicionalmente quando aberto para garantir reset limpo do formulário |
| Unidade da sequência em `/progresso` vs Paper | Leitura de `src/features/progress/utils/progress.ts:89-142` e `ConsistencyTab.tsx:73-84` | false: Paper mostra `semanas`, mas `/progresso` calcula e exibe `dias` | Seguir R9 do PRD: reutilizar `computeStreaks` de `progress.ts` e exibir `dias` para coincidir 100% com `/progresso` (ver ADR 002) |
| Runner de testes automatizados | Leitura de `package.json` | false: nenhum test runner configurado | Verificação via `tsc`/`vite build`, `eslint` escopado e evidência visual via Playwright na interface real |

**Cannot verify here:** comportamento em runtime com dados reais do Supabase sem iniciar o servidor local e autenticar uma sessão; isso será verificado na fase de prova (`prj-prove`).

## Design

### Shapes considered

| | Shape A (Escolhido) | Shape B |
|---|---|---|
| Idea | Agregador dedicado em `src/features/dashboard/` (`api.ts`, `utils.ts`, `useDashboardData.ts`) + reuso de helpers puros de `progress.ts` e modais existentes | Composição de hooks independentes de cada feature (`useCourses`, `useLibrary`, `usePlanning`, `useProgressData`) dentro de `DashboardPage` |
| State owners | `useDashboardData` é o único dono do estado de carregamento, erro e mutações do Dashboard | Múltiplos hooks com estados de loading/erro separados e chamadas redundantes (ex.: signed URLs de capas não usadas no Dashboard) |
| Cost | Cria ~3 arquivos de agregação em `src/features/dashboard/`, mas mantém 1 única fonte de verdade e zero chamadas de Storage | Zero arquivos de API novos, porém gera waterfall/excesso de queries e acoplamento de estados na página |

**Chosen:** Shape A, porque garante um único dono de estado (`useDashboardData`), menor acoplamento para quem chama e evita buscas desnecessárias no Storage (P1, P2, P6).

### Core types and contract

- `src/features/dashboard/types.ts`:
  - `DashboardSnapshot`, `DashboardActivityItem`, `ShameCornerItem`, `DashboardCourseItem`, `DashboardBookItem`, `DashboardWeeklySummary`, `DashboardConsistencyDayCell`, `DashboardConsistencySummary`.
- `src/features/dashboard/api.ts`:
  - `fetchDashboardSnapshot(todayIso: string): Promise<DashboardSnapshot>` — consultas paralelas com colunas explícitas e `.is('deleted_at', null)` para `activities`, `courses`, `books`, `goals`, `study_sessions`, `study_goal_history` e `getActiveStudySession()`.
- `src/features/dashboard/utils.ts` (regras puras de domínio):
  - `R2` → `selectDailyPlanningActivities(activities, todayIso)`
  - `R3, R4, R6` → `selectShameCornerItems(activities, todayIso, nowTimeHHMM)` (retorna `{ items: ShameCornerItem[], totalCount: number }`, máximo 5 visíveis, mais antiga primeiro, "Pendente hoje" por último)
  - `R7` → `selectDashboardCourses(courses)` (até 3 `in_progress` por `position`, completa com `not_started`, exclui `completed`)
  - `R8` → `selectDashboardBooks(books)` (até 3 `reading` por `updated_at` decrescente)
  - `R9, R10` → `computeDashboardWeeklyAndConsistency(sessions, goalHistory, todayIso)` (reutiliza `getSundayWeekBounds`, `resolveGoalForDate`, `buildDayMap`, `computeStreaks` exportados de `src/features/progress/utils/progress.ts`, além de montar a grade de 5 semanas Domingo–Sábado).
- `src/features/dashboard/hooks/useDashboardData.ts`:
  - Único dono do estado (`data`, `isLoading`, `error`, `reload`, `completeActivity`, `cancelActivity`, `handleActivityUpdated`, `handleEntityCreated`).
- `R1` → `src/features/dashboard/components/QuickActionsBar.tsx` + modais em `DashboardPage.tsx` (`ActivityFormModal`, `BookFormModal`, `CreateGoalModal`).
- `R2` → `src/features/dashboard/components/DailyPlanningSection.tsx`.
- `R3, R4, R5, R6` → `src/features/dashboard/components/ShameCornerSection.tsx` + `src/features/dashboard/components/CancelActivityModal.tsx` + `RescheduleActivityModal`.
- `R7, R8` → `src/features/dashboard/components/CoursesAndBooksSection.tsx`.
- `R9, R10` → `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx`.

### Boundaries

- Respostas do Supabase são normalizadas em `src/features/dashboard/api.ts` (colunas explícitas, fallbacks de enum, inteiros não negativos, erros traduzidos em PT-BR capturando `Failed to fetch`).
- Formulários dos modais validam entrada do usuário na fronteira via schemas Zod v4 existentes (`activityFormSchema`, `bookFormSchema`, `createGoalSchema`).
- Componentes internos e `utils.ts` confiam nos tipos normalizados.

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Agregador dedicado em `dashboard/api.ts` vs composição de hooks das features | yes | `plan` (ADR 001) | Shape A: 1 `Promise.all` enxuto sem chamadas de Storage para capas |
| D2 | Unidade da sequência na Consistência (`dias` como `/progresso` vs `semanas` do mockup Paper) | yes | `plan` (ADR 002) | Exibir `dias` usando `computeStreaks` de `progress.ts` para garantir paridade exata exigida por R9 |
| D3 | Mover `/dashboard` para dentro de `<AppLayout />` em `src/app/router.tsx` | no | `plan` | Renderiza `Sidebar` padrão sem duplicar layout |
| D4 | Reusar modais existentes (`ActivityFormModal`, `RescheduleActivityModal`, `BookFormModal`, `CreateGoalModal`) + criar `CancelActivityModal` enxuto | no | `plan` | Evita duplicar formulários e dá confirmação direta para o botão cancelar do Cantinho da Vergonha (R5) |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1 | Abrir `/dashboard` e inspecionar a barra de ações rápidas; testar abertura dos modais de atividade, livro e objetivo e navegação de sessão/curso. | 5 botões visíveis; botão principal exibe "Retomar sessão" quando há sessão ativa/pausada e navega para `/sessoes/nova`; "Cadastrar curso" navega para `/cursos/novo`; modais abrem no Dashboard e atualizam os blocos ao salvar. |
| AC-02 | R2 | Visualizar o bloco "Planejamento do dia" com atividades de hoje (`planned`, `in_progress`, `completed`, `cancelled`) e também sem atividades. | Exibe data de hoje, atividades de hoje (sem `cancelled`) ordenadas por `start_time` (sem horário ao final), estado vazio com atalho quando vazio, e clique leva a `/planejamento`. |
| AC-03 | R3, R4 | Visualizar o "Cantinho da Vergonha" com >5 pendências (dias anteriores + hoje com horário vencido). | Exibe atividades abertas vencidas (incluindo "Pendente hoje", que também segue no Planejamento do dia), sem objetivos, ordenadas da mais antiga para a mais recente, máximo 5 visíveis, selo com total real e link para `/planejamento`. |
| AC-04 | R5 | Acionar concluir, reagendar e cancelar em itens do Cantinho da Vergonha. | Concluir marca `completed` direto; reagendar abre `RescheduleActivityModal`; cancelar abre `CancelActivityModal` e marca `cancelled`; item sai imediatamente do card e atualiza Planejamento do dia. |
| AC-05 | R6 | Abrir `/dashboard` com 0 pendências elegíveis. | Card do Cantinho da Vergonha não é renderizado. |
| AC-06 | R7 | Visualizar "Meus cursos" com cursos `in_progress`, `not_started`, `completed` e curso sem `total_lessons`. | Exibe até 3 cursos (`in_progress` por `position`, completando com `not_started`, sem `completed`), sem percentual enganoso quando `total_lessons` é nulo/0, estado vazio com atalho, clique abre `/cursos/:courseId` e "Ver todos" abre `/cursos`. |
| AC-07 | R8 | Visualizar "Meus livros" com livros `reading`, `want_to_read`, `finished` e livro sem `total_pages`. | Exibe até 3 livros `reading` por `updated_at` decrescente, sem percentual enganoso quando `total_pages` é nulo/0, estado vazio com atalho, clique abre `/biblioteca/:bookId` e "Ver todos" abre `/biblioteca`. |
| AC-08 | R9, R10 | Conferir "Resumo da semana" e "Consistência" no `/dashboard` comparando com `/progresso`. | Semana Domingo–Sábado; horas/meta/%/restante (ou "Meta semanal atingida"), sessões, dias estudados, tempo médio (ou "—" com 0 sessões); sequência atual e maior sequência em `dias` idênticas a `/progresso`; grade de 5 semanas (D S T Q Q S S) e link para `/progresso`. |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Fundação de tipos, API agregadora, lógica pura, hook, export de `buildDayMap` e rota em `AppLayout` | `src/features/dashboard/types.ts`, `src/features/dashboard/api.ts`, `src/features/dashboard/utils.ts`, `src/features/dashboard/hooks/useDashboardData.ts`, `src/features/progress/utils/progress.ts`, `src/app/router.tsx` | — | blocking | — | done |
| S1 | Barra de ações rápidas e seção Planejamento do dia | `src/features/dashboard/components/QuickActionsBar.tsx`, `src/features/dashboard/components/DailyPlanningSection.tsx` | S0 | A | AC-01, AC-02 | done |
| S2 | Seção Cantinho da Vergonha e modal de confirmação de cancelamento | `src/features/dashboard/components/ShameCornerSection.tsx`, `src/features/dashboard/components/CancelActivityModal.tsx` | S0 | A | AC-03, AC-04, AC-05 | done |
| S3 | Seções Meus cursos, Meus livros, Resumo da semana e Consistência | `src/features/dashboard/components/CoursesAndBooksSection.tsx`, `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx` | S0 | A | AC-06, AC-07, AC-08 | done |
| S4 | Composição final de `DashboardPage` com estados de loading/erro e modais integrados | `src/features/dashboard/pages/DashboardPage.tsx` | S1, S2, S3 | B | AC-01..AC-08 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `src/app/router.tsx` | `S0` | Outras slices não editam rotas. |
| `src/features/progress/utils/progress.ts` | `S0` | Apenas `S0` exporta `buildDayMap` e `computeStreaks`; demais slices consomem via `dashboard/utils.ts`. |

## Approval

- [x] Approved by the user on 2026-12-24

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
