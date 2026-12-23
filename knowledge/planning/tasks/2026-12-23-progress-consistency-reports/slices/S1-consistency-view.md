# Slice S1: Aba Consistência e evolução

> Written by `prj-design`. This is the worker's brief.
> `<prj-shared>`: `C:\Users\v91ma\.gemini\config\skills\prj-shared`
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `.agents/skills/mira-design/SKILL.md`
4. `../plan.md`: seções Design, Decisions D2–D4, AC-01 a AC-04
5. `../prd.md`: regras R1–R10, R14

## Goal

Entregar a tela completa da aba **Consistência e evolução** em `/progresso`, fiel ao design no Paper (artboard `Mira v2 · Progresso · Consistência e evolução`), com os 5 KPIs do topo, calendário mensal navegável com 2 tons de amarelo e tooltips, `Estudo vs. Revisão`, `Histórico de semanas`, nota explicativa ajustada e `Evolução das horas` (`Semanas` / `Meses`).

## Owns

- `src/features/progress/components/ProgressCharts.tsx`
- `src/features/progress/components/ConsistencyTab.tsx`

## Must not touch

- `src/app/router.tsx`, `src/features/progress/types.ts`, `api.ts`, `hooks/`, `utils/progress.ts`, `pages/ProgressPage.tsx`: owned by S0
- `src/features/progress/components/ReportsTab.tsx`: owned by S2
- `src/types/database.ts`: read-only

## Shapes to use

- Consome `computeConsistencyViewModel` e `computeHoursEvolution` (de `src/features/progress/utils/progress.ts`) e tipos de `src/features/progress/types.ts`.
- Mantém estado local de navegação mensal (`selectedYear`, `selectedMonth`, inicializados no mês de `todayIso`) e modo do gráfico (`evolutionMode: 'weeks' | 'months'`, padrão `'weeks'`).
- Nota explicativa do calendário ajustada às regras fechadas (sem mencionar "tempo mínimo diário configurado"): reforçar que dias de descanso não apagam o progresso quando a meta semanal de dias é mantida, e que o tom mais escuro destaca dias em que a meta diária foi atingida.
- Gráfico `Evolução das horas` via `chart.js` + `react-chartjs-2` (`<Bar />`, ADR 002), com barra do período atual destacada (`#EBCB5F`) e demais barras em `#F5E1A0`.

## Tests first

Sem test runner configurado no projeto. Validar com `npx eslint src/features/progress` e `npm run build`, mais evidência visual na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-01 | Abrir `/progresso` autenticado na aba Consistência com sessões no mês atual | 5 KPIs corretos, calendário DOM–SÁB com amarelo claro/escuro/pausa/futuro/hoje e tooltip visível no hover/foco | `../evidence/AC-01-consistency-overview.png` |
| AC-02 | Conferir `>` desabilitado no mês atual e clicar `<` para mês anterior | Blocos mensais atualizam com mês anterior e metas históricas; Sequência atual, Maior sequência, Meta semanal e Evolução das horas permanecem no contexto atual | `../evidence/AC-02-month-navigation.png` |
| AC-03 | Alternar `Evolução das horas` entre `Semanas` (12 barras) e `Meses` (6 barras) | Barras, rótulos e subtítulo comparativo atualizam corretamente nos dois modos | `../evidence/AC-03-hours-evolution.png` |
| AC-04 | Navegar para mês sem sessões concluídas | KPIs mensais em `0` e estados vazios limpos sem `NaN` | `../evidence/AC-04-consistency-empty.png` |

## Known premises and environment

- Seguir rigorosamente os tokens de `src/index.css` e `.agents/skills/mira-design/SKILL.md` (Bricolage Grotesque para títulos/KPIs, Inter para corpo, `tabular-nums`, paleta manteiga/creme/areia).
- Não adicionar dependências em `package.json`.
