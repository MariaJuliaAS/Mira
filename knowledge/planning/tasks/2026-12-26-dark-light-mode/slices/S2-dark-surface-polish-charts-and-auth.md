# Slice S2: Polimento de superfícies escuras em gráficos, planejamento, biblioteca e auth

> Written by `prj-design`. This is the worker's brief.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/worker-contract.md`
2. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/principles.md`
3. `../plan.md`: seções `Premises checked`, `Design`, `Acceptance criteria AC-06, AC-07`

## Goal

Gráficos Chart.js em `/progresso`, blocos/chips de categoria em `/planejamento`, prateleira de `/biblioteca`, indicadores de consistência no `/dashboard` e o fundo das telas públicas de autenticação ficam 100% legíveis e confortáveis no modo escuro, mantendo intactas as cores de capa personalizadas (`cover_color`) de cursos e livros.

## Rules covered

- `R3`, `R6`

## Owns

- `src/features/progress/components/ProgressCharts.tsx`
- `src/features/planning/utils.ts`
- `src/features/library/pages/LibraryPage.tsx`
- `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx`
- `src/features/auth/pages/LoginPage.tsx`
- `src/features/auth/pages/RegisterPage.tsx`
- `src/features/auth/pages/VerifyEmailPage.tsx`
- `src/features/auth/pages/AuthCallbackPage.tsx`

## Must not touch

- `src/index.css`, `index.html`, `src/app/Providers.tsx`, `src/features/theme/` (owned by `S0`)
- `src/components/Sidebar.tsx`, `src/components/MiraLogo.tsx`, `src/features/profile/` (owned by `S1`)

## Shapes to use

- `useTheme()` de `@/features/theme/context` em `ProgressCharts.tsx` para selecionar paleta de texto, linha, grid, pontos e tooltip conforme `theme === 'dark'`.
- Variantes `dark:` do Tailwind em `planning/utils.ts` (chips e fundos de categoria), `LibraryPage.tsx` (prateleira), `WeeklySummaryAndConsistencySection.tsx` (borda tracejada) e nas 4 telas de auth (opacidade de `login-bg.svg` no modo escuro).

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-06 | Navegar por `/progresso`, `/planejamento`, `/biblioteca` (com `cover_color` personalizada) e `/sessoes/nova` em modo Escuro | Gráficos, blocos, prateleira e cronômetro legíveis; capas personalizadas intactas | `../evidence/AC-06-dark-surfaces.png` |
| AC-07 | Acessar `/login` e `/signup` em modo Escuro | Cartão, campos, textos, logo e `login-bg.svg` legíveis sobre fundo escuro quente | `../evidence/AC-07-auth-dark.png` |

## Known premises and environment

- Sem test runner configurado; validar com `npx eslint` nos arquivos alterados, `npm run build` e evidência visual na interface real.
