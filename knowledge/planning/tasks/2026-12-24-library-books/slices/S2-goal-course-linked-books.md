# Slice S2: Livros Vinculados em Detalhes do Objetivo e do Curso

> Written by `prj-design`. This is the worker's brief.
> `C:\Users\v91ma\.gemini\config\skills\prj-shared` is the absolute path of the `prj-shared` folder.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: sections Design, Decision D3, AC-05

## Goal

Exibir a seção **Livros vinculados** nas telas de **Detalhes do objetivo** (`/objetivos/:goalId`) e **Detalhes do curso** (`/cursos/:courseId`), permitindo navegar para os detalhes de cada livro vinculado.

## Owns

- `src/features/library/components/LinkedBooksSection.tsx`
- `src/features/goals/pages/GoalDetailPage.tsx`
- `src/features/courses/pages/CourseDetailPage.tsx`

## Must not touch

- `src/features/library/api.ts`, `types.ts`, `schemas.ts`, `utils.ts`, `BookCover.tsx` (owned by S0)
- `src/features/library/pages/`, `src/features/sessions/`, `src/features/progress/` (owned by S1, S3, S4)

## Shapes to use

- `listBooksByGoal` / `listBooksByCourse` em `src/features/library/api.ts`.
- `BookCover` em `src/features/library/components/BookCover.tsx`.

## Tests first

Projeto não possui runner de testes configurado; validação via `npx tsc --noEmit`, `npx eslint` e verificação E2E na interface real.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-05 | Vincular livro a Curso/Objetivo, abrir `/objetivos/:goalId` e `/cursos/:courseId`, depois excluir Curso | Seção "Livros vinculados" visível; após excluir Curso, livro permanece na biblioteca sem vínculo | `../evidence/AC-05-linked-books.png` |

## Known premises and environment

- Seguir o padrão visual de seções já existente em `GoalDetailPage.tsx` e `CourseDetailPage.tsx`.
