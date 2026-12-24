# Slice S3: Integração Livro ↔ Sessões de Estudo

> Written by `prj-design`. This is the worker's brief.
> `C:\Users\v91ma\.gemini\config\skills\prj-shared` is the absolute path of the `prj-shared` folder.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: sections Design, Decision D1, AC-06, AC-07

## Goal

Permitir selecionar opcionalmente um livro ao iniciar, finalizar ou editar uma **Sessão de estudo**, somando `pages_read` no livro ao concluir e sincronizando diferenças ao editar `pages_read`, trocar/remover livro ou excluir a sessão concluída.

## Owns

- `src/features/sessions/`

## Must not touch

- `src/types/database.ts`, `src/features/library/api.ts` (owned by S0)
- `src/features/library/pages/`, `src/features/goals/`, `src/features/courses/`, `src/features/progress/` (owned by S1, S2, S4)

## Shapes to use

- RPCs `start_study_session`, `complete_study_session`, `update_study_session`, `soft_delete_study_session` com `book_id`.
- Priorizar livros `reading` e `want_to_read` no seletor de livros.

## Tests first

Projeto não possui runner de testes configurado; validação via `npx tsc --noEmit`, `npx eslint` e verificação E2E na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-06 | Iniciar/concluir sessão vinculada a livro com `pages_read > 0` | Página atual do livro soma `pages_read` e aplica transições R6 | `../evidence/AC-06-session-book-complete.png` |
| AC-07 | Editar `pages_read`, trocar/remover livro e excluir sessão concluída | Diferença aplicada no livro; redução abaixo do total reverte `Já li → Lendo` | `../evidence/AC-07-session-book-sync.png` |

## Known premises and environment

- Usar `useWatch` em vez de `watch()` nos formulários `react-hook-form`.
