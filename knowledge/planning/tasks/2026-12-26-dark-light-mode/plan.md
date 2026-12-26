# Plan: Modo Escuro e Claro

> Written by `prj-design` (or `prj-bugfix` for a bug), approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `building` · PRD: `prd.md` · Date: 2026-12-26

## Goal

Permitir que usuários da Mira alternem entre modo claro e modo escuro em 100% da plataforma com persistência no dispositivo e sincronização na conta (`user_settings.display_prefs`), usando um `ThemeProvider` dedicado em `src/features/theme/` e uma ponte centralizada de tokens escuros quentes em `src/index.css`.

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/exports.md § UI routes` | `/perfil` (`ProfileSettingsPage`), telas públicas (`/login`, `/signup`, `/verificar-email`, `/auth/callback`), `/onboarding`, `/sessoes/nova` e `/progresso` compõem as rotas da SPA | yes: `src/features/profile/pages/ProfileSettingsPage.tsx:8-82`, `src/features/auth/pages/LoginPage.tsx:5-48`, `src/components/Sidebar.tsx:24-31` |
| `knowledge/architecture/data.md § Models / Entities` | Tabela `public.user_settings` (1:1 com `profiles`) possui `display_prefs: NonNullable<Json>` | yes: `src/types/database.ts:527-558` (0 usos em runtime via `git grep -n --untracked "user_settings" -- src/`) |
| `knowledge/architecture/config.md § Config files` | `src/index.css` define tokens claros da marca (`butter-*`, `cream`, `sand-*`, `line`, `ink-*`) | yes: `src/index.css:1-201` (possui `@custom-variant dark (&:is(.dark *));` e bloco `.dark` padrão do shadcn sem tokens Mira) |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Versões Node 22.14 / npm 10.9 | `node -v; npm -v` | holds (`v22.14.0`, `10.9.2`) | none |
| Projeto compila hoje (`npm run build`) | `npm run build` | holds (`tsc -b && vite build`, 1.24s) | none |
| Projeto passa no lint hoje (`npm run lint`) | `npm run lint` | false: 3 erros pré-existentes (`src/components/ui/button.tsx:57`, `src/features/auth/context/AuthContext.tsx:66,120`) e 3 warnings | Novos arquivos devem passar no `eslint` com 0 erros (separar `context.ts` de `ThemeProvider.tsx`; sem `setState` síncrono em `useEffect`) |
| Sem test runner configurado (`package.json`) | Leitura de `package.json:7-12` | holds (apenas `dev`, `build`, `lint`, `preview`) | Verificação via `eslint`, `tsc -b && vite build` e prova visual real |
| `.env` presente na raiz | `Test-Path .env` | holds (`True`) | none |
| Superfícies usam tokens semânticos (`bg-card`) | `git grep -c --untracked "bg-white" -- src/` | false: 60 arquivos usam `bg-white` | Motivou ADR 001 (ponte `.dark .bg-white` em `src/index.css` sem alterar `--color-white`) |
| Botões `bg-primary` usam `text-primary-foreground` | `git grep -n --untracked "bg-primary" -- src/` | false: 40+ ocorrências usam `bg-primary ... text-foreground` | Motivou ADR 001 (ponte `.dark .bg-primary` com `color: var(--primary-foreground)`) |
| Gráficos Chart.js usam tokens CSS | `git grep -n --untracked "#[0-9A-Fa-f]{6}" -- src/features/progress/` | false: `ProgressCharts.tsx` fixa `#24211A`, `#7B7667`, `#9A9584`, `#F0EBDD`, `#FFFFFF` | Adaptação reativa ao tema em `S2` |
| Logos funcionam em fundo escuro | Inspeção de `src/assets/logo/logo-mira-direita.png` e `logo.png` | false: traço e texto em carvão escuro ficam invisíveis sobre fundo escuro | Adaptação CSS (`dark:invert dark:hue-rotate-180`) em `S1` |
| `login-bg.svg` compatível com fundo escuro | `git grep -n --untracked "login-bg" -- src/` + leitura de `src/assets/login-bg.svg:1-40` | holds (traços translúcidos `#EBCB5F2E` / `#F5E1A08C`) | Reduzir opacidade no escuro nas 4 telas de auth em `S2` |

**Cannot verify here:** Políticas RLS (`SELECT`, `INSERT`, `UPDATE`) de `public.user_settings` no Supabase (não há pasta `supabase/migrations/` local). Consequência: `S0` verifica leitura e `upsert` em `public.user_settings` com sessão autenticada; se RLS bloquear escrita, reportar a política SQL necessária ao usuário antes de prosseguir.

## Design

### Shapes considered

| | Shape A (escolhido) | Shape B |
|---|---|---|
| Idea | `ThemeProvider` dedicado em `src/features/theme/` + ponte centralizada `.dark` em `src/index.css` + ajustes cirúrgicos em canvas/hex/logos | Estado de tema dentro de `AuthContext` + refatoração de ~60 arquivos (`bg-white` → `bg-card`, `text-foreground` → `text-primary-foreground`) |
| State owners | `ThemeProvider` é o único dono do tema; `AuthContext` só fornece `user?.id` | `AuthContext` acumula sessão, perfil e preferência visual |
| Cost | Baixo acoplamento, diff pequeno, zero risco de regressão em telas existentes; exige ponte `.dark .bg-white` em `src/index.css` | Diff gigante em 60+ arquivos, alto risco de conflito e regressão visual |

**Chosen:** Shape A, pelos princípios **P1** (menor mudança que atinge o objetivo), **P2** (dono único do estado de tema) e **P6** (isolamento de posse sem tocar `AuthContext` nem 60 arquivos de outras features).

### Core types and contract

- `src/features/theme/types.ts`:
  - `export type ThemeMode = 'light' | 'dark'`
  - `export interface ThemeContextValue { theme: ThemeMode; setTheme: (next: ThemeMode) => void; toggleTheme: () => void; isSyncing: boolean; syncWarning: string | null; dismissSyncWarning: () => void }`
- `src/features/theme/storage.ts`:
  - `THEME_STORAGE_KEY = 'mira:theme'`
  - `parseThemeMode(value: unknown): ThemeMode | null`
  - `readStoredTheme(): ThemeMode` (fallback `'light'`)
  - `writeStoredTheme(theme: ThemeMode): void`
  - `applyThemeToDocument(theme: ThemeMode): void` (adiciona/remove classe `dark` em `document.documentElement` e define `colorScheme`)
- `src/features/theme/api.ts`:
  - `fetchUserThemePreference(userId: string): Promise<ThemeMode | null>`
  - `saveUserThemePreference(userId: string, theme: ThemeMode): Promise<void>` (lê `display_prefs` atual, faz merge preservando outras chaves e executa `upsert` em `user_settings` por `user_id`, com erros traduzidos para pt-BR)
- `src/features/theme/context.ts`:
  - `ThemeContext` e `useTheme()`
- `src/features/theme/ThemeProvider.tsx`:
  - Inicializa com `readStoredTheme()`, sincroniza com `fetchUserThemePreference(user.id)` quando autenticado (preferência da conta prevalece; se conta não tiver tema salvo, adota `'light'`), mantém o último tema no dispositivo no logout (`userId === null`), aplica troca otimista imediata e exibe `ThemeSyncToast` em erro de rede.

**Mapeamento de regras do PRD:**
- `R1` → `src/features/theme/storage.ts`, `index.html`, `src/features/theme/ThemeProvider.tsx`
- `R2` → `src/components/Sidebar.tsx`, `src/features/profile/components/AppearanceSection.tsx`, `src/features/profile/pages/ProfileSettingsPage.tsx`
- `R3` → `src/index.css`, `index.html`, `src/features/progress/components/ProgressCharts.tsx`, `src/features/planning/utils.ts`, `src/features/library/pages/LibraryPage.tsx`, `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx`, `src/features/auth/pages/{LoginPage,RegisterPage,VerifyEmailPage,AuthCallbackPage}.tsx`
- `R4` → `src/features/theme/ThemeProvider.tsx`, `src/features/theme/api.ts`, `src/features/theme/storage.ts`, `src/features/theme/components/ThemeSyncToast.tsx`
- `R5` → `src/features/theme/ThemeProvider.tsx`
- `R6` → `src/index.css`

### Boundaries

- `parseThemeMode(raw: unknown): ThemeMode | null` em `src/features/theme/storage.ts` valida valores vindos de `localStorage` (`mira:theme`) e de `user_settings.display_prefs.theme`. Qualquer valor diferente de `'light' | 'dark'` retorna `null`, e o consumidor cai com segurança no padrão `'light'`.

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Ponte semântica centralizada em `src/index.css` vs. refatoração de ~60 arquivos | yes | ADR `adr/001-centralized-dark-css-bridge.md` | Ponte `.dark` em `src/index.css` (incluindo `.dark .bg-white` e `.dark .bg-primary`) sem alterar `--color-white` (P1) |
| D2 | `ThemeProvider` isolado com persistência dual e anti-FOUC em `index.html` | yes | ADR `adr/002-isolated-theme-provider-dual-persistence.md` | Módulo `src/features/theme/` consumindo `useAuth()`, `localStorage` + `user_settings.display_prefs` (P2, P3) |
| D3 | Formato de `display_prefs` no Postgres | no | plan | `{ ...existingDisplayPrefs, theme: 'light' \| 'dark' }` preservando futuras chaves |
| D4 | Paleta escura quente da Mira (R6) | no | plan | Superfícies carvão quente (`#171512` base, `#201D18` card, `#1C1915` sidebar, `#F4EFE4` texto, `#E9CE7C` butter primário com `#1C1810` foreground) |
| D5 | Adaptação visual do logo no modo escuro | no | plan | Filtro CSS no `<img>` (`dark:invert dark:hue-rotate-180`) preservando o ponto amarelo sem duplicar PNGs |
| D6 | Aviso discreto de erro de sincronização | no | plan | Componente `ThemeSyncToast` (`role="status"`) sem adicionar dependência externa em `package.json` |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1, R2 | Abrir a Mira em navegador limpo e acessar `/perfil` e a barra lateral | Interface abre em modo Claro; barra lateral exibe atalho de tema e `/perfil` exibe seção **Aparência** com Claro selecionado |
| AC-02 | R2, R3 | Clicar no atalho rápido de tema na barra lateral estando no `/dashboard` | Toda a tela (sidebar, cards, textos, badges) muda imediatamente para modo Escuro quente sem recarregar |
| AC-03 | R2 | Abrir `/perfil`, alternar entre Claro e Escuro na seção Aparência e observar a barra lateral | O controle em `/perfil` e o atalho na barra lateral refletem sempre o mesmo estado ativo |
| AC-04 | R4 | Com modo Escuro ativo, recarregar a página (`F5`) | A página reabre diretamente no modo Escuro sem flash claro inicial |
| AC-05 | R4, R5 | Fazer logout com modo Escuro ativo, observar `/login`, limpar `localStorage` e fazer login novamente | `/login` permanece em modo Escuro; após limpar `localStorage` e autenticar, a conta restaura o modo Escuro salvo em `user_settings.display_prefs` |
| AC-06 | R3, R6 | Navegar por `/progresso`, `/planejamento`, `/biblioteca` (incluindo livros com `cover_color` personalizada) e `/sessoes/nova` em modo Escuro | Gráficos Chart.js, blocos de planejamento, prateleiras da biblioteca e cronômetro têm contraste legível; cores de capa personalizadas permanecem intactas |
| AC-07 | R3, R6 | Acessar `/login` e `/signup` em modo Escuro | Cartão, campos, textos e `login-bg.svg` são legíveis sobre fundo escuro quente, com logo visível |
| AC-08 | R4 | Simular falha de rede ao salvar preferência em `user_settings` e alternar o tema | Tema muda imediatamente na tela e aparece aviso discreto informando falha na sincronização na conta |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Fundação de tema: `ThemeProvider`, persistência local/Supabase, anti-FOUC e tokens escuros quentes em `src/index.css` | `index.html`, `src/index.css`, `src/app/Providers.tsx`, `src/features/theme/` | — | blocking | — | done |
| S1 | Controles de tema na barra lateral e em `/perfil` + adaptação de logo no escuro | `src/components/Sidebar.tsx`, `src/components/MiraLogo.tsx`, `src/features/profile/components/AppearanceSection.tsx`, `src/features/profile/pages/ProfileSettingsPage.tsx` | S0 | A | AC-01, AC-02, AC-03, AC-04, AC-05, AC-08 | done |
| S2 | Polimento de superfícies escuras em gráficos Chart.js, planejamento, biblioteca, dashboard e telas de auth | `src/features/progress/components/ProgressCharts.tsx`, `src/features/planning/utils.ts`, `src/features/library/pages/LibraryPage.tsx`, `src/features/dashboard/components/WeeklySummaryAndConsistencySection.tsx`, `src/features/auth/pages/LoginPage.tsx`, `src/features/auth/pages/RegisterPage.tsx`, `src/features/auth/pages/VerifyEmailPage.tsx`, `src/features/auth/pages/AuthCallbackPage.tsx` | S0 | A | AC-06, AC-07 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `src/index.css`, `index.html`, `src/app/Providers.tsx` | `S0` | `S1` e `S2` não editam tokens globais; reportar ajuste necessário se faltar algum token |
| `package.json` | — | Nenhuma nova dependência necessária |

## Approval

- [x] Approved by the user on 2026-12-26

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
