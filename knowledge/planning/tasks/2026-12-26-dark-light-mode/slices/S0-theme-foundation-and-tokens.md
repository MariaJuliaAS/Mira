# Slice S0: Fundação de tema, persistência e tokens escuros quentes

> Written by `prj-design`. This is the worker's brief.
> Plan: `../plan.md` · Group: blocking · Depends on: none

## Read first

1. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/worker-contract.md`
2. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/principles.md`
3. `../plan.md`: seções `Premises checked`, `Design`, `Decisions D1–D6`

## Goal

Existe a infraestrutura completa de tema Claro/Escuro na Mira: aplicação imediata sem flash claro ao carregar (`index.html`), paleta escura quente + ponte semântica em `src/index.css`, `ThemeProvider` isolado com persistência em `localStorage` e sincronização em `public.user_settings.display_prefs`, e `ThemeSyncToast` para falhas de sincronização.

## Rules covered

- `R1`, `R3` (base CSS), `R4`, `R5`, `R6`

## Owns

- `index.html`
- `src/index.css`
- `src/app/Providers.tsx`
- `src/features/theme/` (`types.ts`, `storage.ts`, `api.ts`, `context.ts`, `ThemeProvider.tsx`, `components/ThemeSyncToast.tsx`)

## Must not touch

- `src/features/auth/context/AuthContext.tsx`
- `src/components/Sidebar.tsx`, `src/features/profile/` (owned by `S1`)
- `src/features/progress/`, `src/features/planning/`, `src/features/library/`, `src/features/dashboard/`, `src/features/auth/pages/` (owned by `S2`)
- `src/types/database.ts`, `package.json`

## Shapes to use

- `ThemeMode = 'light' | 'dark'` em `src/features/theme/types.ts`.
- `parseThemeMode(raw: unknown): ThemeMode | null` em `src/features/theme/storage.ts` (fronteira P3).
- `fetchUserThemePreference(userId)` e `saveUserThemePreference(userId, theme)` em `src/features/theme/api.ts` usando `supabase.from('user_settings')` com merge de `display_prefs` e erros traduzidos para pt-BR.
- `ThemeProvider` em `src/features/theme/ThemeProvider.tsx` conectado em `src/app/Providers.tsx` dentro de `AuthProvider`.
- Bloco `.dark` em `src/index.css` com paleta quente da Mira e ponte `.dark .bg-white` / `.dark .bg-primary.text-foreground` (ADR 001).

## Known premises and environment

- **Verificação obrigatória antes de concluir S0:** testar leitura e `upsert` em `public.user_settings` com sessão autenticada para confirmar que as políticas RLS permitem a operação. Se RLS bloquear, reportar a política SQL necessária ao usuário.
- Novos arquivos devem passar no `npx eslint <arquivos>` com 0 erros e no `npm run build` sem erros.
