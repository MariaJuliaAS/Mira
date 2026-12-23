# Slice S2: Aba Desempenho e relatórios

> Written by `prj-design`. This is the worker's brief.
> `<prj-shared>`: `C:\Users\v91ma\.gemini\config\skills\prj-shared`
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `.agents/skills/mira-design/SKILL.md`
4. `../plan.md`: seções Design, Decisions D2–D4, AC-05 a AC-08
5. `../prd.md`: regras R1, R4, R11–R14

## Goal

Entregar a tela completa da aba **Desempenho e relatórios** em `/progresso`, fiel ao design no Paper (artboard `Mira v2 · Progresso · Desempenho e relatórios`), com filtros de período e objetivo, 4 KPIs principais com comparativo percentual, 3 métricas complementares, `Tempo por objetivo` e gráfico SVG `Evolução dos acertos` com tooltips.

## Owns

- `src/features/progress/components/ReportsTab.tsx` (consome `AccuracyEvolutionLineChart` de `ProgressCharts.tsx`)

## Must not touch

- `src/app/router.tsx`, `src/features/progress/types.ts`, `api.ts`, `hooks/`, `utils/progress.ts`, `pages/ProgressPage.tsx`: owned by S0
- `src/features/progress/components/ConsistencyTab.tsx`: owned by S1
- `src/types/database.ts`: read-only

## Shapes to use

- Consome `computePerformanceReport` (de `src/features/progress/utils/progress.ts`) e tipos de `src/features/progress/types.ts`.
- Mantém estado local dos filtros: `period: ReportPeriod` (padrão `'last_30_days'`) e `selectedGoalId: string | 'all'` (padrão `'all'`).
- Gráfico `Evolução dos acertos` via `chart.js` + `react-chartjs-2` (`<Line />`, ADR 002) com linha contínua, marcadores circulares (último ponto destacado em `#EBCB5F`), tooltip nativo do Chart.js e nota *"Exibe apenas períodos em que houve resolução de questões registrada."*

## Tests first

Sem test runner configurado no projeto. Validar com `npx eslint src/features/progress` e `npm run build`, mais evidência visual na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-05 | Abrir aba **Desempenho e relatórios** e alternar entre `Últimos 30 dias`, `Esta semana` e `Últimos 3 meses` | 4 KPIs principais, variação `%` e 3 métricas complementares recalculam corretamente | `../evidence/AC-05-reports-periods.png` |
| AC-06 | Abrir filtro `Objetivo: Todos`, conferir `Tempo por objetivo` e selecionar um objetivo | Dropdown lista objetivos não excluídos; `Tempo por objetivo` inclui arquivados/concluídos e `Sem objetivo` (se > 0h); filtrar por objetivo atualiza todos os blocos | `../evidence/AC-06-reports-goal-filter.png` |
| AC-07 | Inspecionar `Evolução dos acertos` nos 3 períodos e interagir com pontos | Granularidade dia/semana/mês, resumo `X% → Y%` (ou percentual único se 1 ponto) e tooltip visível | `../evidence/AC-07-accuracy-evolution.png` |
| AC-08 | Selecionar recorte sem sessões, sem questões ou com período anterior zerado | KPIs `0`, `0 resolvidas` / `—`, estados vazios nos gráficos e badge `%` omitido quando período anterior é `0h` | `../evidence/AC-08-reports-empty.png` |

## Known premises and environment

- Seguir rigorosamente os tokens de `src/index.css` e `.agents/skills/mira-design/SKILL.md`.
- Não adicionar dependências em `package.json`.
