# S2: Cantinho da Vergonha e confirmação de cancelamento

## Goal
Implementar a seção "Cantinho da Vergonha" com até 5 pendências, selo de contagem real, ações rápidas (concluir, reagendar, cancelar) e modal de confirmação de cancelamento.

## Rules covered (R<n>)
R3, R4, R5, R6

## Owns (arquivos que cria ou altera, e o que muda em cada um)
- `src/features/dashboard/components/ShameCornerSection.tsx`: renderiza o card (oculto quando `totalCount === 0`), selo com total real, até 5 itens com badge de atraso ("X dias de atraso" / "Pendente hoje"), botões concluir/reagendar/cancelar e link para `/planejamento` quando `totalCount > 5`.
- `src/features/dashboard/components/CancelActivityModal.tsx`: modal de confirmação simples para cancelar atividade a partir do Cantinho da Vergonha.

## Must not touch
`src/app/router.tsx`, `src/features/dashboard/api.ts`, `utils.ts`, `useDashboardData.ts`, `DashboardPage.tsx`.

## In scope / Out of scope
- In: UI do Cantinho da Vergonha e confirmação de cancelamento.
- Out: `RescheduleActivityModal` (reutilizado de `src/features/planning/components/RescheduleActivityModal.tsx`).

## Depends on
S0

## Parallel group
A

## Contracts it uses or exposes
Consome `ShameCornerItem[]` e `totalCount: number`.

## Acceptance criteria (cenário e Pass when)
- `AC-03`: Exibe atividades abertas vencidas (incluindo "Pendente hoje"), sem objetivos, ordenadas da mais antiga para a mais recente, máximo 5 visíveis, selo com total real e link para `/planejamento` quando > 5.
- `AC-04`: Concluir marca `completed` direto; reagendar abre `RescheduleActivityModal`; cancelar abre `CancelActivityModal` e marca `cancelled`.
- `AC-05`: Card não é renderizado quando `totalCount === 0`.

## Definition of done
`AC-03`, `AC-04` e `AC-05` prontos para composição em `S4`, build e lint escopado verdes, nenhum arquivo fora de `Owns`.
