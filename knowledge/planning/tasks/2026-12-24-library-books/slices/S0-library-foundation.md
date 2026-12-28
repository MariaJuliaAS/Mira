# Slice S0: Fundação da Biblioteca (SQL, Storage, Rotas, Sidebar e Base de `library/`)

> Written by `prj-design`. This is the worker's brief.
> `C:\Users\v91ma\.gemini\config\skills\prj-shared` is the absolute path of the `prj-shared` folder.
> Plan: `../plan.md` · Group: blocking · Depends on: none

## Read first

1. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/worker-contract.md`
2. `C:\Users\v91ma\.gemini\config\skills\prj-shared/references/principles.md`
3. `../plan.md`: sections Design, Decisions D1–D2, AC-09

## Goal

Preparar toda a fundação compartilhada do módulo **Minha biblioteca**: script SQL (`public.books`, `study_sessions.book_id`, bucket `book-covers`, RPCs atômicas), tipos do Supabase em `src/types/database.ts`, limpeza de livros/capas em `delete-account`, rotas `/biblioteca` e `/biblioteca/:bookId`, item na `Sidebar` e contratos/API/utils/`BookCover` em `src/features/library/`.

## Owns

- `sql/001-library-books.sql`
- `src/types/database.ts`
- `supabase/functions/delete-account/index.ts`
- `src/app/router.tsx`
- `src/components/Sidebar.tsx`
- `src/features/library/types.ts`
- `src/features/library/schemas.ts`
- `src/features/library/utils.ts`
- `src/features/library/api.ts`
- `src/features/library/components/BookCover.tsx`

## Must not touch

- `src/features/goals/` (owned by S2)
- `src/features/courses/` (owned by S2)
- `src/features/sessions/` (owned by S3)
- `src/features/progress/` (owned by S4)

## Shapes to use

- Seguir `../plan.md § Core types and contract` e `§ Boundaries`.
- Usar `useWatch` (nunca `watch()`) caso haja formulários.
- Seguir `.agents/skills/mira-design/SKILL.md` para cores e ícone padrão de livro em `BookCover.tsx`.

## Tests first

Projeto não possui runner de testes configurado; validação via `npx tsc --noEmit`, `npx eslint` nos arquivos modificados e `npm run build`.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-09 | `npx tsc --noEmit` + `npx eslint` nos arquivos de `S0` + inspeção de `delete-account/index.ts` | Typecheck e lint verdes; `delete-account` remove `book-covers` e `books` | `../evidence/S0-foundation-check.txt` |

## Known premises and environment

- Sem `supabase` CLI local; aplicar `sql/001-library-books.sql` no Supabase Dashboard antes de finalizar `S0` ou registrar instrução explícita caso dependa de ação manual do usuário.
