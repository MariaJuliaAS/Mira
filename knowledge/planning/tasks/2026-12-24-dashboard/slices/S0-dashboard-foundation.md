# S0: Fundação do Dashboard (tipos, API, lógica pura, hook e rota)

## Goal
Criar a camada de dados, lógica pura de seleção/cálculo, hook `useDashboardData`, exportar `buildDayMap`/`computeStreaks` em `progress.ts` e mover `/dashboard` para dentro de `AppLayout` em `router.tsx`.

## Rules covered (R<n>)
Base estrutural para R1–R10.

## Owns (arquivos que cria ou altera, e o que muda em cada um)
- `src/features/dashboard/types.ts`: define tipos `DashboardSnapshot`, `DashboardActivityItem`, `ShameCornerItem`, `DashboardCourseItem`, `DashboardBookItem`, `DashboardWeeklySummary`, `DashboardConsistencyDayCell`, `DashboardConsistencySummary`.
- `src/features/dashboard/api.ts`: implementa `fetchDashboardSnapshot(todayIso)` com queries explícitas, filtro `.is('deleted_at', null)` e erros traduzidos em PT-BR.
- `src/features/dashboard/utils.ts`: implementa funções puras `selectDailyPlanningActivities`, `selectShameCornerItems`, `selectDashboardCourses`, `selectDashboardBooks` e `computeDashboardWeeklyAndConsistency`.
- `src/features/dashboard/hooks/useDashboardData.ts`: implementa o hook único de estado e ações (`completeActivity`, `cancelActivity`, `handleActivityUpdated`, `handleEntityCreated`, `reload`).
- `src/features/progress/utils/progress.ts`: exporta `buildDayMap` e `computeStreaks`.
- `src/app/router.tsx`: move `{ path: '/dashboard', element: <DashboardPage /> }` para dentro de `AppLayout`.

## Must not touch
Componentes visuais de `src/features/dashboard/components/`, `DashboardPage.tsx` e arquivos de outras features além de `progress.ts` e `router.tsx`.

## In scope / Out of scope
- In: tipos, queries, funções puras, hook e rota.
- Out: componentes de UI do Dashboard.

## Depends on
—

## Parallel group
blocking

## Contracts it uses or exposes
Expõe `useDashboardData` e os tipos de `src/features/dashboard/types.ts` para `S1`, `S2`, `S3` e `S4`.

## Acceptance criteria (cenário e Pass when)
Verificado indiretamente por `S1`–`S4` e pelo build (`npm run build`) + lint escopado verdes.

## Definition of done
`npm run build` e `npx eslint src/features/dashboard src/app/router.tsx src/features/progress/utils/progress.ts` passam sem erros; nenhum arquivo alterado fora de `Owns`.
