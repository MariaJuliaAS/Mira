# ADR 002: ThemeProvider isolado com persistência dual e anti-FOUC

Status: accepted

## Context

O PRD exige que o tema Claro/Escuro:
- abra já no tema lembrado no dispositivo antes mesmo do login (`R4`);
- sincronize com `public.user_settings.display_prefs` quando autenticado, prevalecendo a preferência da conta no login (`R4`);
- mantenha o último tema ativo no dispositivo ao fazer logout (`R5`);
- exiba aviso discreto se falhar a sincronização na conta sem travar a troca na tela.

Hoje `AuthContext.tsx` gerencia apenas sessão e `profiles`, e possui 2 erros pré-existentes de `eslint`.

## Options considered

1. **Colocar o estado de tema dentro de `AuthContext.tsx`.**
   - Prós: um único provider no topo.
   - Contras: acopla preferência visual à autenticação, mistura responsabilidades e toca um arquivo sensível (`AGENTS.md` pede cautela ao mexer em `src/features/auth/`).
2. **Criar `src/features/theme/` com `ThemeProvider` próprio** consumindo `useAuth()`, persistindo em `localStorage` (`mira:theme`) e sincronizando com `user_settings.display_prefs`, combinado com um script inline mínimo em `index.html` para aplicar `.dark` antes da primeira pintura (anti-FOUC).
   - Prós: dono único e claro do estado (P2), validação na fronteira via `parseThemeMode` (P3), zero alteração em `AuthContext.tsx` (P6).
   - Contras: adiciona um provider em `src/app/Providers.tsx`.

## Decision

Adotar a **Opção 2 (`ThemeProvider` isolado em `src/features/theme/` + script anti-FOUC em `index.html`)**, pelos princípios **P2** (formato dos dados e dono único do estado) e **P3** (validar na fronteira).

## Consequences

- `src/features/auth/context/AuthContext.tsx` não é modificado.
- `index.html` recebe um script síncrono mínimo que lê `localStorage.getItem('mira:theme')` e aplica `.dark` em `<html>` apenas quando o valor for `'dark'`.
- `ThemeProvider` separa `context.ts` de `ThemeProvider.tsx` para cumprir `react-refresh/only-export-components` no `eslint`.
