# S1: Ações rápidas e Planejamento do dia

## Goal
Implementar a barra de 5 ações rápidas e a seção "Planejamento do dia" seguindo o design do Paper.

## Rules covered (R<n>)
R1, R2

## Owns (arquivos que cria ou altera, e o que muda em cada um)
- `src/features/dashboard/components/QuickActionsBar.tsx`: renderiza os 5 botões de ação rápida (*Iniciar sessão de estudo* / *Retomar sessão*, *Adicionar atividade*, *Cadastrar curso*, *Adicionar livro*, *Cadastrar objetivo*).
- `src/features/dashboard/components/DailyPlanningSection.tsx`: renderiza o cabeçalho com data de hoje, link "Ver planejamento completo" (`/planejamento`), lista de atividades do dia e estado vazio com atalho.

## Must not touch
`src/app/router.tsx`, `src/features/dashboard/api.ts`, `utils.ts`, `useDashboardData.ts`, `DashboardPage.tsx`.

## In scope / Out of scope
- In: UI e callbacks dos 2 blocos superiores do Dashboard.
- Out: modais em si (orquestrados em `S4`).

## Depends on
S0

## Parallel group
A

## Contracts it uses or exposes
Consome `DashboardActivityItem` e `hasActiveSession: boolean`.

## Acceptance criteria (cenário e Pass when)
- `AC-01`: 5 botões visíveis; botão principal muda para "Retomar sessão" quando há sessão ativa/pausada e navega para `/sessoes/nova`; "Cadastrar curso" navega para `/cursos/novo`; demais acionam callbacks de modal.
- `AC-02`: Lista atividades de hoje (sem `cancelled`) ordenadas por `start_time`, exibe estado vazio com atalho quando vazio e navega para `/planejamento` ao clicar.

## Definition of done
`AC-01` e `AC-02` prontos para composição em `S4`, build e lint escopado verdes, nenhum arquivo fora de `Owns`.
