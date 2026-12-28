# Mira

Web platform for organizing, planning, and tracking studies (public exams, residencies, certifications, job applications, and courses).

**Stack:** TypeScript ~6.0 · npm 10.9 (Node 22.14) · React 19.3, Vite 8.4, React Router 7.18, Tailwind CSS 4.3, shadcn (`base-nova` / Base UI) · Supabase (Postgres, Auth, Storage) · No test runner configured

Artifact language: Brazilian Portuguese

## Start here

{{Knowledge base index — `INDEX.md` and `knowledge/` do not exist yet in this repo.}} For UI work, read `.agents/skills/mira-design/SKILL.md` before creating or editing screens.

## Commands

Requires `.env` at the repository root with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`) — see `src/lib/supabase.ts`.

```bash
npm install                         # install dependencies
npm run dev                         # run locally (Vite dev server)
npm run lint                        # lint (eslint .)
npm run build                       # type check and build (tsc -b && vite build)
npm run preview                     # preview production build
```

## Project map

| Path | What it holds |
|---|---|
| `src/app/` | App bootstrap, `Providers`, `router.tsx`, route guards (`guards.tsx`), and `layouts/AppLayout.tsx`. |
| `src/features/` | Domain modules (`auth`, `onboarding`, `dashboard`, `goals`, `courses`). New features go here. |
| `src/components/` | Shared components (`Sidebar.tsx`, `MiraLogo.tsx`) and `ui/` shadcn primitives. |
| `src/lib/` | Shared infrastructure (`supabase.ts` client and remember-me auth storage). |
| `src/types/database.ts` | Generated Supabase database types. Do not hand-edit; regenerate from Supabase. |
| `src/index.css` | Tailwind v4 `@theme` design tokens, brand palette, and font imports. |
| `dist/` | Vite build output. Generated; do not edit. |

## Code conventions

- **Feature-first layout**: Each domain feature under `src/features/<name>/` keeps Supabase calls in `api.ts`, Zod validation schemas and inferred form types in `schemas.ts`, domain types in `types.ts`, data-fetching hooks in `hooks/`, UI components in `components/`, and route views in `pages/` (`auth`, `goals`, `courses`, `onboarding`).
- **Translated API errors**: Feature `api.ts` modules catch Supabase errors (including `'Failed to fetch'` network errors) and throw `new Error(...)` with user-facing Brazilian Portuguese messages instead of leaking raw Supabase errors to components (`auth/api.ts`, `goals/api.ts`, `courses/api.ts`, `onboarding/api.ts`).
- **Explicit column selection and soft-delete filtering**: Queries select explicit column lists (e.g. `GOAL_COLUMNS`, `COURSE_COLUMNS`) rather than `select('*')` and filter `.is('deleted_at', null)` on soft-deletable tables (`goals`, `courses`).
- **Form validation**: Forms use `react-hook-form` + `@hookform/resolvers` + Zod v4 schemas in `schemas.ts`, trimming strings and exporting `z.infer<typeof ...Schema>` types (`auth`, `goals`, `courses`, `onboarding`).

```ts
// ✅ Do: select explicit columns, filter deleted_at, and throw a translated Error (src/features/goals/api.ts)
export async function listGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select(GOAL_COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível carregar seus objetivos.'))
  }

  return (data ?? []).map(normalizeGoal)
}

// ❌ Don't: use select('*'), skip deleted_at filtering, or throw raw Supabase errors to UI components
export async function listGoalsBad() {
  const { data, error } = await supabase.from('goals').select('*')
  if (error) throw error
  return data
}
```

## Tests

- No test runner or test files are configured yet. {{Add test location and rules once a test runner is chosen.}}

## Git and pull requests

- Branches: `feat/<short-description>` (branched from/merged into `dev`). Never commit directly to `main` (or `{{confirm if dev is also PR-only}}`).
- Commits: {{confirm commit style — history uses short imperative English messages without prefixes}}.
- PR description: what changed, why, how to test, and evidence (lint/build output; screenshot if the UI changed). {{Who reviews/merges PRs?}}

## Boundaries

✅ **Always**
- Run `npm run lint` and `npm run build` before saying you are done, and show the output.
- Follow an existing feature pattern (`src/features/goals/`, `src/features/courses/`) before creating a new one.
- Follow `.agents/skills/mira-design/SKILL.md` when creating or editing UI.

⚠️ **Ask first**
- Adding or upgrading a dependency in `package.json`.
- Changing the Supabase database schema, RPCs, RLS policies, or regenerating `src/types/database.ts`.
- Modifying authentication, session storage, or route guards (`src/lib/supabase.ts`, `src/features/auth/`, `src/app/guards.tsx`).

🚫 **Never**
- Commit secrets (`.env`, Supabase keys, tokens) or personal data.
- Hand-edit `src/types/database.ts` or `dist/`.
- Push to `main`, force-push, or merge a PR.

## Definition of done

- [ ] `npm run lint` and `npm run build` pass, with the output in the PR.
- [ ] Every acceptance criterion has evidence (including screenshots for UI changes).
- [ ] UI copy and error messages are in Brazilian Portuguese and follow `.agents/skills/mira-design/SKILL.md`.

## More

- Design system guide: `.agents/skills/mira-design/SKILL.md`
- {{Knowledge base index: INDEX.md (not yet created)}}
