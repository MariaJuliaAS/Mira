# Slice S0: Rota `/progresso`, camada de dados e núcleo de regras puras

> Written by `prj-design`. This is the worker's brief.
> `<prj-shared>`: `C:\Users\v91ma\.gemini\config\skills\prj-shared`
> Plan: `../plan.md` · Group: blocking · Depends on: none

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: seções Design, Decisions D1–D4, Shared resources
4. `../prd.md`: regras R1–R14

## Goal

Disponibilizar a rota privada `/progresso` no roteador, o carregamento paginado e normalizado das tabelas `study_sessions`, `study_goal_history` e `goals`, todas as funções puras de cálculo de Consistência e Relatórios (R1–R14) e o shell `ProgressPage` com navegação entre abas e stubs mínimos para S1 e S2 compilarem em paralelo.

## Owns

- `src/app/router.tsx` (registrar `{ path: '/progresso', element: <ProgressPage /> }` dentro de `AppLayout`)
- `src/features/progress/types.ts`
- `src/features/progress/api.ts`
- `src/features/progress/hooks/useProgressData.ts`
- `src/features/progress/utils/progress.ts` (datas Domingo–Sábado, cálculos de Consistência e Relatórios)
- `src/features/progress/pages/ProgressPage.tsx`

## Must not touch

- `src/types/database.ts`: gerado pelo Supabase, somente leitura
- `package.json` e `package-lock.json`: nenhuma dependência nova
- `src/features/auth/*`, `src/components/ui/button.tsx`: fora de escopo (possuem erros de lint pré-existentes)
- `src/features/sessions/*`, `src/features/planning/*`: não alterar lógica existente de semana Segunda–Domingo

## Shapes to use

- **Shape A** (`../plan.md § Design` e `../adr/001-client-side-progress-aggregation.md`):
  - `api.ts`: selecionar colunas explícitas, `.eq('status', 'completed').is('deleted_at', null)`, paginar `.range(from, from + 999)` até retornar < 1000 linhas, traduzir erros para PT-BR (incluindo `'Failed to fetch'`), normalizar nulos numéricos para `0`.
  - `utils/dates.ts`: `getTodayIsoInTimezone(timezone)`, `getSundayWeekBounds(isoDate)` (R4: Domingo–Sábado), `getMonthGrid(year, month)` (grade completa de semanas Domingo–Sábado do mês), formatadores de horas (`58h 40`, `11h 20`, `0h`) e meses em PT-BR.
  - `utils/consistency.ts`: `resolveGoalForDate(isoDate, goalHistory)` (R8), `computeStreaks(sessions, goalHistory, todayIso)` (R2, R4, R5), `computeConsistencyViewModel(sessions, goalHistory, todayIso, selectedYear, selectedMonth)` (R2–R9), `computeHoursEvolution(sessions, goalHistory, todayIso, mode)` (R4, R10: 12 semanas ou 6 meses ancorados em `todayIso`).
  - `utils/reports.ts`: `getReportDateBounds(period, todayIso)` (R4, R11, R12), `computePerformanceReport(sessions, goals, todayIso, period, goalId)` (R1, R11–R14).
  - `pages/ProgressPage.tsx`: controla `?aba=consistencia|relatorios` (padrão `consistencia`), exibe estado de loading/erro com botão de tentar novamente, e renderiza `ConsistencyView` ou `PerformanceReportsView` recebendo os dados de `useProgressData` + controle de troca de aba.

## Tests first

O projeto não possui test runner configurado (`package.json` não tem Vitest/Jest). Verificar tipos, lint e build; garantir que todas as funções em `utils/` sejam puras e sem efeitos colaterais para futura cobertura unitária.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| S0-check | `npx eslint src/features/progress src/app/router.tsx` e `npm run build` | 0 erros e 0 warnings nos arquivos da slice; `tsc -b && vite build` verde | `../evidence/S0-foundation-check.txt` |

## Known premises and environment

- Node `v22.14.0`, npm `10.9.2`, `.env` presente.
- `eslint .` global tem 3 erros pré-existentes fora de `src/features/progress/`; validar sempre `npx eslint src/features/progress src/app/router.tsx` com 0 problemas.
- `profiles.timezone` pode estar ausente ou inválido em ambientes locais: aplicar fallback para o timezone local do navegador.
