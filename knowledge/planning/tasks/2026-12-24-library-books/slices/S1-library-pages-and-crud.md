# Slice S1: Telas e Modais da Biblioteca

> Written by `prj-design`. This is the worker's brief.
> `C:\Users\v91ma\.gemini\config\skills\prj-shared` is the absolute path of the `prj-shared` folder.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: sections Design, AC-01, AC-02, AC-03, AC-04

## Goal

Entregar a experiência completa de **Minha biblioteca**: listagem em estantes (`Lendo`, `Quero ler`, `Já li`) com busca e filtros, tela de **Detalhes do livro** (progresso, avaliação 1–5 estrelas removível, anotações, transições de estante), modal de **Adicionar/Editar livro**, popover de **Atualizar página** e modal de **Confirmar exclusão**.

## Owns

- `src/features/library/hooks/`
- `src/features/library/components/BookShelfCard.tsx`
- `src/features/library/components/BookFormModal.tsx`
- `src/features/library/components/DeleteBookModal.tsx`
- `src/features/library/components/UpdatePagePopover.tsx`
- `src/features/library/pages/LibraryPage.tsx`
- `src/features/library/pages/BookDetailPage.tsx`

## Must not touch

- `src/types/database.ts`, `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/features/library/api.ts`, `src/features/library/types.ts`, `src/features/library/schemas.ts`, `src/features/library/utils.ts` (owned by S0)
- `src/features/goals/`, `src/features/courses/`, `src/features/sessions/`, `src/features/progress/` (owned by S2–S4)

## Shapes to use

- Contratos e funções de `src/features/library/api.ts`, `types.ts`, `schemas.ts`, `utils.ts` e `BookCover.tsx`.
- Seguir `.agents/skills/mira-design/SKILL.md` e os artboards do Paper (`3I2-0`, `a7CG`, `a7CH`, `a7CI`).

## Tests first

Projeto não possui runner de testes configurado; validação via `npx tsc --noEmit`, `npx eslint` e verificação E2E na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-01 | Cadastrar livro mínimo (sem total) e livro completo com capa/cor em `/biblioteca` | Validações e renderização corretas | `../evidence/AC-01-library-create.png` |
| AC-02 | Testar transições de estante, "Marcar como concluído" e datas manuais em `/biblioteca/:bookId` | Estante, datas e página atualizam conforme R5/R6 | `../evidence/AC-02-book-transitions.png` |
| AC-03 | Avaliar estrelas, limpar nota, salvar anotações, buscar e filtrar | Persistência e filtros corretos | `../evidence/AC-03-book-detail-filters.png` |
| AC-04 | Remover livro via modal de confirmação | Livro removido sem afetar sessões concluídas | `../evidence/AC-04-book-delete.png` |

## Known premises and environment

- Usar `useWatch` em vez de `watch()` nos formulários `react-hook-form`.
