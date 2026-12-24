# S4: Composição final da DashboardPage

## Goal
Integrar `useDashboardData`, as seções `S1`–`S3`, os modais de criação/reagendamento/cancelamento e os estados de carregamento/erro em `DashboardPage.tsx`.

## Rules covered (R<n>)
R1–R10

## Owns (arquivos que cria ou altera, e o que muda em cada um)
- `src/features/dashboard/pages/DashboardPage.tsx`: substitui a tela provisória pela composição completa do Dashboard com skeleton de carregamento, banner de erro amigável com tentar novamente, feedback de ações e modais (`ActivityFormModal`, `BookFormModal`, `CreateGoalModal`, `RescheduleActivityModal`, `CancelActivityModal`).

## Must not touch
`src/app/router.tsx`, `src/features/progress/utils/progress.ts`, `api.ts`, `utils.ts`.

## In scope / Out of scope
- In: orquestração da página `/dashboard`.
- Out: edição inline ou novas rotas.

## Depends on
S1, S2, S3

## Parallel group
B

## Contracts it uses or exposes
Integra `useDashboardData` com `QuickActionsBar`, `DailyPlanningSection`, `ShameCornerSection`, `CoursesAndBooksSection`, `WeeklySummaryAndConsistencySection` e modais existentes.

## Acceptance criteria (cenário e Pass when)
- `AC-01`..`AC-08`: todos os fluxos funcionam ponta a ponta em `/dashboard`.

## Definition of done
`npm run build` e `npx eslint src/features/dashboard src/app/router.tsx src/features/progress/utils/progress.ts` passam sem erros; todos os critérios `AC-01`..`AC-08` verificáveis na UI real; nenhum arquivo alterado fora de `Owns`.
