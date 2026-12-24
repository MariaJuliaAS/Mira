# ADR 001: Agregador dedicado no Dashboard e reuso de helpers de Progresso

Status: `accepted`

## Context

O Dashboard (`/dashboard`) precisa exibir dados de 6 entidades diferentes (`activities`, `courses`, `books`, `goals`, `study_sessions`, `study_goal_history`) além da sessão ativa, sem criar novas tabelas no banco.

## Options considered

- **Shape A — Agregador dedicado (`src/features/dashboard/api.ts` + `utils.ts` + `useDashboardData.ts`)**: consulta apenas as colunas necessárias em paralelo via `Promise.all`, reutiliza funções puras de `src/features/progress/utils/progress.ts` e centraliza o estado em um único hook.
- **Shape B — Composição de hooks das features**: chamar `useCourses`, `useLibrary`, `usePlanning`, `useProgressData` diretamente em `DashboardPage.tsx`.

## Decision

Escolher **Shape A** (Princípios P1, P2 e P6). Evita buscar URLs assinadas de capas no Storage (que não são exibidas nos cards do Dashboard), evita múltiplos estados de loading/erro desconexos e mantém `useDashboardData` como único dono do estado da tela.

## Consequences

- `src/features/progress/utils/progress.ts` passa a exportar `buildDayMap` e `computeStreaks` para reuso direto em `src/features/dashboard/utils.ts`.
- O Dashboard faz um único carregamento paralelo enxuto e atualiza localmente/recarrega de forma coordenada após ações no Cantinho da Vergonha ou criação via modais.
