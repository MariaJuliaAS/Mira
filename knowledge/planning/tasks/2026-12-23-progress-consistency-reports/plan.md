# Plan: Progresso — Consistência, Evolução e Relatórios

> Written by `prj-design` (or `prj-bugfix` for a bug), approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `building` · PRD: `prd.md` · Date: 2026-12-23

## Goal

Entregar o módulo **Progresso** (`/progresso`) com as abas **Consistência e evolução** e **Desempenho e relatórios** fiéis ao design no Paper, reutilizando integralmente as tabelas já existentes (`study_sessions`, `study_goal_history`, `goals`) sem alterações de schema no backend, utilizando `chart.js` + `react-chartjs-2` para os gráficos.

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/exports.md § UI routes` | `Sidebar` já possui link `/progresso`, mas `router.tsx` não registra a rota. | yes: `src/components/Sidebar.tsx:21`, `src/app/router.tsx:44-56` (ausente em `AppLayout.children`) |
| `knowledge/architecture/data.md § StudySession` | `study_sessions` tem `session_date`, `status`, `duration_minutes`, `is_review`, `pages_read`, `video_minutes`, `questions_total`, `questions_correct`, `goal_id`, `deleted_at`. | yes: `src/types/database.ts:310-335` |
| `knowledge/architecture/data.md § StudyGoalHistory` | `study_goal_history` versiona `daily_hours_goal`, `weekly_days_goal`, `weekly_hours_goal` por `valid_from`, com view `current_study_goals`. | yes: `src/types/database.ts:266-280`, `src/types/database.ts:469-478` |
| `knowledge/architecture/data.md § Goal` | `goals` possui `id`, `title`, `status` (`active \| paused \| completed \| archived`) e `deleted_at`. | yes: `src/types/database.ts:183-196` |
| `knowledge/architecture/data.md § Profile` | `profiles` possui `timezone` e já é exposto em `useAuth().profile`. | yes: `src/types/database.ts:231-239`, `src/features/auth/context/AuthContext.tsx:16` |
| `knowledge/architecture/config.md § Config files` | Tokens de paleta (`butter-*`, `cream`, `sand-*`, `line`, `ink-*`, `success`, `danger`) definidos em `src/index.css`. | yes: `src/index.css:84-135` |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Runtime Node 22.14 / npm 10.9 | `node -v; npm -v` | holds (`v22.14.0`, `10.9.2`) | none |
| Build (`tsc -b && vite build`) passa hoje | `npm run build` | holds (`✓ built in 1.57s`, 0 erros TS) | none (alerta de chunk > 500 kB já existente) |
| Lint (`eslint .`) passa hoje | `npm run lint` | false: 3 erros e 3 warnings pré-existentes em `src/components/ui/button.tsx` e `src/features/auth/context/AuthContext.tsx` / modals | Não alterar `AuthContext.tsx` nem `button.tsx`; garantir 0 erros/warnings em `npx eslint src/features/progress src/app/router.tsx` |
| Existência de `.env` local | `Test-Path .env` | holds (`True`) | none |
| Biblioteca de gráficos instalada | leitura de `package.json:12-30` | false: nenhuma lib de gráficos instalada inicialmente | Instalar `chart.js` + `react-chartjs-2` conforme aprovação do usuário (ADR 002) |
| Test runner configurado | leitura de `package.json:6-11` | false: sem Vitest/Jest/Playwright em `package.json` | Verificação via `tsc -b`, `eslint`, build e evidência visual na interface real (`prj-prove`) |
| Padrão de semana em `sessions/utils.ts` | leitura de `src/features/sessions/utils.ts:62-70` | false para Progresso: `sessions/utils.ts` usa Segunda–Domingo | Criar helpers próprios Domingo–Sábado em `src/features/progress/utils/dates.ts` (R4) |

**Cannot verify here:** RLS policies reais e índices exatos em `study_sessions` no Postgres remoto da Supabase (migrations são gerenciadas no dashboard, sem pasta `supabase/migrations/`). Consequência: `progress/api.ts` usa exclusivamente colunas já comprovadas em `src/types/database.ts` e paginação via `.range()` para contornar o limite padrão de 1.000 linhas do PostgREST.

## Design

### Shapes considered

| | Shape A (Agregação pura no cliente) | Shape B (Novas RPCs no Supabase Postgres) |
|---|---|---|
| Idea | `progress/api.ts` carrega 1 snapshot enxuto (`study_sessions` concluídas, `study_goal_history`, `goals`) com paginação `.range()`; funções puras em `progress/utils/` calculam Consistência e Relatórios em memória (`useMemo`). | Criar RPCs SQL no dashboard da Supabase (`get_progress_consistency`, `get_progress_report`), regenerar `src/types/database.ts` e disparar nova requisição a cada troca de mês/filtro. |
| State owners | `useProgressData` detém o snapshot bruto; `ProgressPage` detém a aba ativa; cada aba detém apenas filtros locais (`selectedYearMonth`, `evolutionMode`, `period`, `goalId`). | Postgres detém cálculos; cliente gerencia múltiplos estados assíncronos por aba e filtro. |
| Cost | Transfere histórico de sessões concluídas (8 colunas enxutas); zero alteração no banco; troca de mês/filtro instantânea. | Exige alteração manual no dashboard da Supabase, regeneração de tipos e latência de rede a cada interação. |

**Chosen:** Shape A, pelos princípios **P1** (menor mudança que atinge o objetivo, sem mexer no schema/RPCs nem em `src/types/database.ts`), **P2** (tipos e funções puras como única fonte de verdade das regras R1–R14) e **P13** (um único dono para dados brutos e zero latência nos filtros). Documentado em [ADR 001](adr/001-client-side-progress-aggregation.md).

### Core types and contract

Todos os tipos vivem em `src/features/progress/types.ts`:

```ts
export type ProgressTab = 'consistency' | 'reports'
export type HoursEvolutionMode = 'weeks' | 'months'
export type ReportPeriod = 'this_week' | 'last_30_days' | 'last_3_months'

export interface ProgressSession {
  id: string
  session_date: string // YYYY-MM-DD
  duration_minutes: number
  is_review: boolean
  pages_read: number
  video_minutes: number
  questions_total: number
  questions_correct: number
  goal_id: string | null
}

export interface StudyGoalHistoryEntry {
  id: string
  valid_from: string // YYYY-MM-DD
  daily_hours_goal: number
  weekly_days_goal: number
  weekly_hours_goal: number
}

export interface ProgressGoal {
  id: string
  title: string
  status: 'active' | 'paused' | 'completed' | 'archived'
}

export type CalendarDayState = 'future' | 'rest' | 'studied_light' | 'studied_goal'
```

**Mapeamento de regras do PRD por arquivo:**
- `R1` (sessões concluídas e `deleted_at IS NULL`) → `src/features/progress/api.ts` (filtro SQL + normalização)
- `R2`, `R3`, `R5`, `R6`, `R7`, `R8`, `R9`, `R10` (dia válido, intensidade no calendário, sequência atual/maior, meta semanal, escopo mensal, metas históricas, Estudo vs. Revisão, Evolução das horas) → `src/features/progress/utils/consistency.ts`
- `R4` (semana Domingo–Sábado e timezone `profiles.timezone`) → `src/features/progress/utils/dates.ts`
- `R11`, `R12`, `R13` (filtros de período/objetivo, comparativo `%`, Tempo por objetivo, Evolução dos acertos) → `src/features/progress/utils/reports.ts`
- `R14` (somente leitura, tooltips e estados vazios) → `src/features/progress/components/*`

### Boundaries

- **`src/features/progress/api.ts` (P3):** única fronteira com o Supabase. Seleciona colunas explícitas (`PROGRESS_SESSION_COLUMNS`, `GOAL_HISTORY_COLUMNS`, `PROGRESS_GOAL_COLUMNS`), filtra `.eq('status', 'completed').is('deleted_at', null)`, pagina via `.range(from, from + 999)` para não truncar acima de 1.000 linhas, converte nulos numéricos (`duration_minutes`, `pages_read`, `video_minutes`, `questions_total`, `questions_correct`) para inteiros seguros `>= 0` e traduz erros do Supabase / `'Failed to fetch'` para mensagens em PT-BR.
- **`src/features/progress/utils/dates.ts` (P3):** valida `profiles.timezone` com `try/catch` em `Intl.DateTimeFormat`, usando o fuso local do navegador como fallback seguro.
- Tudo dentro de `utils/consistency.ts`, `utils/reports.ts` e `components/*` confia nos tipos já normalizados.

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Agregação de progresso/relatórios no cliente (Shape A) vs. novas RPCs SQL | yes | plan + [ADR 001](adr/001-client-side-progress-aggregation.md) | Shape A: queries paginadas enxutas em `api.ts` + funções puras no cliente (P1, P2, zero alterações no banco). |
| D2 | Chart.js (`chart.js` + `react-chartjs-2`) para gráficos vs. SVG/HTML nativos | yes | plan + [ADR 002](adr/002-native-svg-tailwind-charts.md) (aprovado com ajuste do usuário) | Usar `chart.js` + `react-chartjs-2` com implementação enxuta e plugin inline para valores nas barras. |
| D3 | Helper próprio de semana Domingo–Sábado e timezone em `progress/utils/dates.ts` | no | plan | `sessions/utils.ts` usa Segunda–Domingo; Progresso usa Domingo–Sábado (R4) e `profiles.timezone`. |
| D4 | Ambas as abas servidas em `/progresso` com query param `?aba=consistencia\|relatorios` | no | plan | Mantém a rota única `/progresso` da `Sidebar` e preserva a aba ativa ao recarregar. |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1, R2, R3, R4, R5, R6 | Acessar `/progresso` autenticado na aba padrão **Consistência** com sessões concluídas no mês atual (incluindo dias abaixo e acima de `daily_hours_goal`, dias sem estudo e sessão ativa/pausada) | 5 KPIs do topo refletem apenas sessões concluídas; calendário `DOM–SÁB` mostra amarelo claro (< meta diária), amarelo escuro (≥ meta diária), cinza (pausa), contorno neutro (futuro) e borda escura em hoje; hover/foco no dia exibe tooltip com horas e sessões. |
| AC-02 | R5, R7, R8, R9 | Na aba **Consistência**, conferir botão `>` desabilitado no mês atual e clicar em `<` para um mês anterior | Cabeçalho muda para `PROGRESSO · <MÊS ANTERIOR>`, calendário, `Dias válidos no mês`, `Revisões no mês`, `Estudo vs. Revisão` e `Histórico de semanas` (usando meta histórica) atualizam; `Sequência atual`, `Maior sequência`, `Meta semanal` e `Evolução das horas` permanecem inalterados. |
| AC-03 | R4, R10 | Em `Evolução das horas`, conferir modo `Semanas` e alternar para `Meses` | Modo `Semanas` exibe 12 barras semanais (`DOM–SÁB`) com texto comparativo das últimas 4 vs. primeiras 4 semanas e `weekly_hours_goal`; modo `Meses` exibe 6 barras mensais com comparativo dos últimos 3 vs. primeiros 3 meses. |
| AC-04 | R14 | Navegar para um mês sem sessões concluídas na aba **Consistência** | `Dias válidos no mês` exibe `0 dias`, `Revisões no mês` exibe `0`, `Estudo vs. Revisão` e calendário exibem estados vazios limpos sem `NaN` ou erro. |
| AC-05 | R1, R4, R11, R12 | Clicar na aba **Desempenho e relatórios** e alternar entre `Últimos 30 dias` (padrão), `Esta semana` e `Últimos 3 meses` | 4 KPIs principais (`Horas estudadas` com variação `% vs. período anterior`, `Sessões` com média, `Dias estudados`, `Revisões`) e 3 métricas complementares (`Páginas lidas`, `Vídeos assistidos`, `Desempenho em questões`) recalculam corretamente em cada período. |
| AC-06 | R11, R13 | Na aba **Desempenho e relatórios**, abrir o seletor `Objetivo: Todos`, conferir `Tempo por objetivo` e selecionar um objetivo específico | Dropdown lista todos os objetivos não excluídos; `Tempo por objetivo` inclui objetivos arquivados/concluídos com tempo no período e linha final `Sem objetivo` (quando > 0h); ao filtrar por um objetivo, todos os KPIs e gráficos recalculam para ele e `Tempo por objetivo` exibe 100%. |
| AC-07 | R13, R14 | Na aba **Desempenho e relatórios**, inspecionar `Evolução dos acertos` nos 3 períodos e passar o mouse sobre os pontos | Exibe apenas buckets com questões (por dia em `Esta semana`, semana em `Últimos 30 dias`, mês em `Últimos 3 meses`), resumo `X% → Y%` (ou percentual único sem seta quando houver 1 ponto) e tooltip com taxa e total de questões. |
| AC-08 | R12, R14 | Filtrar um recorte sem sessões, sem questões ou com período anterior zerado em **Desempenho e relatórios** | Sem sessões: KPIs `0` e estados vazios; sem questões: `0 resolvidas`, `—` e estado vazio em `Evolução dos acertos`; período anterior `0h`: badge de variação `%` omitido em `Horas estudadas`. |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Rota `/progresso`, camada de dados paginada, núcleo de regras puras (R1–R14) e shell `ProgressPage` | `src/app/router.tsx`, `src/features/progress/types.ts`, `src/features/progress/api.ts`, `src/features/progress/hooks/useProgressData.ts`, `src/features/progress/utils/progress.ts`, `src/features/progress/pages/ProgressPage.tsx` | — | blocking | — | done |
| S1 | UI da aba **Consistência e evolução** + gráfico `HoursEvolutionBarChart` (Chart.js) | `src/features/progress/components/ProgressCharts.tsx`, `src/features/progress/components/ConsistencyTab.tsx` | S0 | A | AC-01, AC-02, AC-03, AC-04 | done |
| S2 | UI da aba **Desempenho e relatórios** + gráfico `AccuracyEvolutionLineChart` (Chart.js) | `src/features/progress/components/ReportsTab.tsx` (consome `ProgressCharts.tsx`) | S0 | A | AC-05, AC-06, AC-07, AC-08 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `src/app/router.tsx` | S0 | S1 e S2 não editam rotas. |
| `src/features/progress/types.ts`, `api.ts`, `hooks/`, `utils/progress.ts` | S0 | S1 e S2 apenas consomem os contratos e view models. |
| `package.json`, `package-lock.json` | S0 (instalação de `chart.js` e `react-chartjs-2`) | Nenhuma outra dependência adicionada. |
| `src/types/database.ts` | nenhum (read-only) | Não alterar tipos gerados do banco. |

## Approval

- [x] Approved by the user on 2026-12-23 (com uso de `chart.js` + `react-chartjs-2`)

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
