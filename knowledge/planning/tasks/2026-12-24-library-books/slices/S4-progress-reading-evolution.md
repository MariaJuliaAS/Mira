# Slice S4: Evolução da Leitura em Progresso

> Written by `prj-design`. This is the worker's brief.
> `C:\Users\v91ma\.gemini\config\skills\prj-shared` is the absolute path of the `prj-shared` folder.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: sections Design, Decision D4, AC-08

## Goal

Adicionar o bloco **Evolução da leitura** na aba *Consistência e evolução* de `/progresso`, exibindo gráfico semanal de páginas lidas no período selecionado (via sessões concluídas), total de páginas lidas e livros concluídos no período.

## Owns

- `src/features/progress/`

## Must not touch

- `src/types/database.ts`, `src/features/library/` (owned by S0, S1, S2)
- `src/features/sessions/` (owned by S3)

## Shapes to use

- Estender `ProgressSnapshot` em `src/features/progress/types.ts` e `src/features/progress/api.ts` para incluir livros concluídos (`finished_at`) no período.
- Reutilizar padrão de gráfico Chart.js em `src/features/progress/components/ProgressCharts.tsx`.

## Tests first

Projeto não possui runner de testes configurado; validação via `npx tsc --noEmit`, `npx eslint` e verificação E2E na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-08 | Abrir `/progresso` (aba *Consistência e evolução*) com e sem páginas lidas no período | Gráfico semanal de páginas lidas, total de páginas e livros concluídos visíveis (ou estado vazio) | `../evidence/AC-08-progress-reading.png` |

## Known premises and environment

- Seguir o padrão visual de `ConsistencyTab.tsx`.
