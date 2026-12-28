# S3: Meus cursos, Meus livros, Resumo da semana e Consistência

## Goal
Implementar as seções inferiores do Dashboard: "Meus cursos", "Meus livros", "Resumo da semana" e "Consistência" (semana Domingo–Sábado).

## Rules covered (R<n>)
R7, R8, R9, R10

## Owns (arquivos que cria ou altera, e o que muda em cada um)
- `src/features/dashboard/components/CoursesAndBooksSection.tsx`: grid lado a lado com até 3 cursos e até 3 livros, barras de progresso (sem percentual enganoso quando total é nulo/0), links "Ver todos" e estados vazios com atalho.
- `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx`: cards "Resumo da semana" e "Consistência" com semana Domingo–Sábado, grade de 5 semanas (`D S T Q Q S S`), sequência atual e maior sequência em `dias` idênticas a `/progresso`, e link para `/progresso`.

## Must not touch
`src/app/router.tsx`, `src/features/dashboard/api.ts`, `utils.ts`, `useDashboardData.ts`, `DashboardPage.tsx`.

## In scope / Out of scope
- In: UI das 4 seções inferiores do Dashboard.
- Out: lógica de cálculo (já isolada em `S0`).

## Depends on
S0

## Parallel group
A

## Contracts it uses or exposes
Consome `DashboardCourseItem[]`, `DashboardBookItem[]`, `DashboardWeeklySummary` e `DashboardConsistencySummary`.

## Acceptance criteria (cenário e Pass when)
- `AC-06`: Até 3 cursos (`in_progress` por `position`, completando com `not_started`, sem `completed`), sem percentual enganoso sem `total_lessons`, estado vazio, clique abre `/cursos/:courseId` e "Ver todos" abre `/cursos`.
- `AC-07`: Até 3 livros `reading` por `updated_at` decrescente, sem percentual enganoso sem `total_pages`, estado vazio, clique abre `/biblioteca/:bookId` e "Ver todos" abre `/biblioteca`.
- `AC-08`: Resumo semanal e Consistência em Domingo–Sábado com números e sequências (em `dias`) idênticos a `/progresso`.

## Definition of done
`AC-06`, `AC-07` e `AC-08` prontos para composição em `S4`, build e lint escopado verdes, nenhum arquivo fora de `Owns`.
