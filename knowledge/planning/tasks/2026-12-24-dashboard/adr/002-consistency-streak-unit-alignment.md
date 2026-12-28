# ADR 002: Alinhamento da unidade de sequência na Consistência

Status: `accepted`

## Context

O mockup do Paper (`Mira v2 · Dashboard · Desktop`) ilustra a Consistência com "3 semanas" e "8 semanas", enquanto a implementação real de `/progresso` (`src/features/progress/utils/progress.ts` e `ConsistencyTab.tsx`) calcula e exibe `currentStreak` e `bestStreak` em **dias** ("dias sem quebrar a meta"). A regra R9 do PRD exige que os números do Dashboard coincidam exatamente com `/progresso`.

## Options considered

- **Opção A — Exibir em `dias` usando `computeStreaks` de `progress.ts`**: garante paridade exata entre `/dashboard` e `/progresso`.
- **Opção B — Exibir em `semanas` apenas no Dashboard**: divergiria dos números exibidos em `/progresso`, violando R9.

## Decision

Escolher **Opção A** (Princípios P4 e P9): reutilizar `computeStreaks` de `src/features/progress/utils/progress.ts` e exibir a unidade `dias` na seção de Consistência do Dashboard.

## Consequences

- Os valores de sequência atual e maior sequência no Dashboard serão sempre idênticos aos de `/progresso`.
- O layout visual do card de Consistência no Paper é preservado, trocando apenas o rótulo de unidade de `semanas` para `dias`.
