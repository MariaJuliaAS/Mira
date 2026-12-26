# Slice S1: Controles de tema na barra lateral, Perfil e Logo

> Written by `prj-design`. This is the worker's brief.
> Plan: `../plan.md` · Group: A · Depends on: S0

## Read first

1. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/worker-contract.md`
2. `C:/Users/v91ma/.gemini/config/skills/prj-shared/references/principles.md`
3. `../plan.md`: seções `Design`, `Decisions D2, D5, D6`, `Acceptance criteria AC-01–AC-05, AC-08`

## Goal

O usuário autenticado consegue alternar entre modo Claro e modo Escuro tanto pelo atalho rápido na barra lateral (recolhida, expandida e mobile) quanto pela nova seção **Aparência** em `/perfil`, com o logo da Mira legível nos dois modos e aviso discreto em caso de falha de sincronização.

## Rules covered

- `R1`, `R2`, `R4`, `R5`

## Owns

- `src/components/Sidebar.tsx`
- `src/components/MiraLogo.tsx`
- `src/features/profile/components/AppearanceSection.tsx`
- `src/features/profile/pages/ProfileSettingsPage.tsx`

## Must not touch

- `src/index.css`, `index.html`, `src/app/Providers.tsx`, `src/features/theme/` (owned by `S0`)
- Arquivos de `S2` (`ProgressCharts.tsx`, `planning/utils.ts`, `LibraryPage.tsx`, `WeeklySummaryAndConsistencySection.tsx`, `auth/pages/*`)

## Shapes to use

- `useTheme()` de `@/features/theme/context` (`theme`, `setTheme`, `toggleTheme`).
- Logo com filtro CSS no modo escuro (`dark:invert dark:hue-rotate-180`) em `MiraLogo.tsx` e nos `<img>` de logo em `Sidebar.tsx`.
- Seção `AppearanceSection.tsx` seguindo o padrão visual de `PersonalInfoSection.tsx` / `StudyGoalsSection.tsx` e `.agents/skills/mira-design/SKILL.md`, com duas opções explícitas: **Claro** e **Escuro**.

## Verification bar

| AC | Command or steps | Pass when | Evidence file |
|---|---|---|---|
| AC-01 | Abrir Mira limpa e acessar `/perfil` e barra lateral | Padrão Claro ativo; atalho na sidebar e seção Aparência em `/perfil` visíveis | `../evidence/AC-01-default-light.png` |
| AC-02 | Clicar no atalho de tema na barra lateral no `/dashboard` | Toda a interface muda para Escuro quente imediatamente | `../evidence/AC-02-sidebar-toggle.png` |
| AC-03 | Alternar entre Claro e Escuro em `/perfil` | Seção Aparência e atalho na sidebar sincronizados | `../evidence/AC-03-profile-appearance.png` |
| AC-04 | Recarregar página (`F5`) com modo Escuro ativo | Página reabre em Escuro sem flash claro | `../evidence/AC-04-reload-persistence.png` |
| AC-05 | Fazer logout, limpar `localStorage` e fazer login | `/login` mantém Escuro no logout; login restaura tema da conta | `../evidence/AC-05-auth-sync.png` |
| AC-08 | Simular falha de rede ao salvar preferência | Tema muda na tela e exibe aviso discreto de falha na sincronização | `../evidence/AC-08-sync-warning.png` |

## Known premises and environment

- Sem test runner configurado; validar com `npx eslint` nos arquivos alterados, `npm run build` e evidência visual na interface real.
