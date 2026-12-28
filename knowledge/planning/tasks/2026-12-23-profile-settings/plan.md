# Plan: Perfil e configurações

> Written by `prj-design` (or `prj-bugfix` for a bug), approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `building` · PRD: `prd.md` · Date: 2026-12-23

## Goal

Entregar a tela única **Perfil e configurações** (`/perfil`) fiel ao layout do Paper (ocultando itens fora de escopo), permitindo visualizar resumo de estudos, enviar/trocar/remover foto de perfil, editar nome completo, fuso horário e metas de estudo versionadas, e excluir permanentemente a conta mediante confirmação de senha — sem alterar `src/features/auth/` nem `src/types/database.ts`.

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/data.md § Profile` | `public.profiles` já possui `id`, `full_name`, `avatar_path`, `timezone`, `onboarding_completed_at`, `created_at`, `updated_at`. | yes: `src/types/database.ts:249-266`, `src/features/auth/api.ts:73-77` |
| `knowledge/architecture/data.md § StudyGoalHistory` e `§ Database RPCs` | View `current_study_goals` e RPC `set_study_goals(p_daily_hours, p_weekly_days, p_weekly_hours)` já existem e versionam `study_goal_history`. | yes: `src/types/database.ts:276-296`, `469-478`, `624-644` |
| `knowledge/architecture/data.md § StudySession` | `study_sessions` possui `id`, `session_date`, `duration_minutes`, `status`, `deleted_at`. | yes: `src/types/database.ts:310-335` |
| `knowledge/architecture/exports.md § UI routes` | Rotas autenticadas com sidebar vivem em `AppLayout` dentro de `PrivateRoute`; não há rota de perfil/configurações; `Sidebar.tsx` tem botão de perfil sem navegação e sem `Sair da conta`. | yes: `src/app/router.tsx:33-59`, `src/components/Sidebar.tsx:66-79` |
| `knowledge/architecture/dependencies.md § Datastores` | Capas usam bucket privado `course-covers` com URL assinada TTL 3600s (`<userId>/<courseId>/cover.<ext>`); nenhum bucket de avatares existe no código. | yes: `src/features/courses/api.ts:13-14`, `41-49`, `239-295` (`git grep -E "storage\.from|avatar" -- src supabase`) |
| `knowledge/glossary/terms.md § Progress` | Progresso calcula sequência semanal em `progress/utils/progress.ts`; para o perfil (`R9`), maior sequência é de dias corridos consecutivos com pelo menos 1 sessão concluída. | yes: `src/features/progress/utils/progress.ts:127-170` |
| `knowledge/architecture/config.md § Config files` | Tokens `butter-*`, `cream`, `sand-*`, `line`, `border`, `ink-*`, `danger*`, `success*` em `src/index.css`; `Modal` reutilizável em `src/components/ui/modal.tsx`. | yes: `src/index.css:89-145`, `src/components/ui/modal.tsx:1-60` |
| Limites do Onboarding (código) | `MIN_DAILY_HOURS = 0.5`, `MAX_DAILY_HOURS = 16` em `onboarding/schemas.ts`. | yes: `src/features/onboarding/schemas.ts:3-6` |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Runtime Node 22.14 / npm 10.9 | `node -v; npm -v` | holds (`v22.14.0`, `10.9.2`) | none |
| Typecheck (`npx tsc -b --noEmit`) | `npx tsc -b --noEmit` | holds (0 erros) | none |
| Lint global (`npm run lint`) | `npm run lint` | false: 3 erros e 3 warnings pré-existentes fora do escopo (`src/components/ui/button.tsx`, `src/features/auth/context/AuthContext.tsx`, `RegisterForm.tsx`, `CreateGoalModal.tsx`, `EditGoalModal.tsx`) | Não alterar `AuthContext.tsx` nem `button.tsx`; exigir 0 erros/warnings via `npx eslint` nos arquivos criados/alterados pela tarefa + `npm run build` verde |
| Existência de `.env` local | `Test-Path ".env"` | holds (`True`) | none |
| Lista nativa de fusos IANA (`Intl.supportedValuesOf('timeZone')`) | `node -e "Intl.supportedValuesOf('timeZone').length"` | holds (`417` fusos no Node 22 / navegadores modernos) | Sem dependência externa de timezone; incluir lista fallback estática para resiliência |
| `supabase` CLI instalado globalmente | `Get-Command supabase` | false (não encontrado no PATH) | Deploy da Edge Function `delete-account` em `S0` via `npx supabase functions deploy` ou pelo Dashboard Supabase |
| `playwright` CLI instalado globalmente | `Get-Command playwright` | false (não encontrado no PATH; sem test runner em `package.json`) | Evidência visual via `npx playwright` ou browser embutido na fase `prj-prove` |
| Pasta `supabase/migrations/` ou `supabase/functions/` | `Get-ChildItem -Recurse supabase` | false (apenas `supabase/.temp/`) | Criar `supabase/functions/delete-account/index.ts` em `S0` e fornecer SQL idempotente do bucket/RLS para execução no Dashboard Supabase |

**Cannot verify here:** estado real das políticas RLS de `UPDATE` em `public.profiles`, existência/configuração do bucket `avatars` no projeto Supabase remoto, corpo SQL exato da RPC `set_study_goals` (incluindo múltiplas atualizações no mesmo dia) e comportamento `ON DELETE CASCADE` das FKs em `auth.users`/`profiles`. **Consequência:** `S0` é bloqueante e inicia verificando/provisionando bucket `avatars` + RLS, política `UPDATE` de `profiles`, comportamento de `set_study_goals` e deploy/smoke-test da Edge Function `delete-account`, registrando a saída em `evidence/S0-supabase-setup.txt`.

## Design

### Shapes considered

| | Shape A (Escolhido) | Shape B | Shape C |
|---|---|---|---|
| Idea | Feature dedicada `src/features/profile/` + bucket privado `avatars` com path versionado (`${userId}/avatar-${timestamp}.${ext}`) + `UserAvatar` / `useSignedAvatarUrl` (cache TTL em memória) + Edge Function `delete-account` com validação de senha server-side. | Expandir `AuthContext` com estado de avatar e mutações de perfil + RPC SQL `SECURITY DEFINER` `delete_my_account()` com validação de senha apenas no cliente. | Bucket público `avatars` + reutilizar `fetchProgressSnapshot` de `src/features/progress/api.ts`. |
| State owners | `AuthContext` permanece intocado e segue como único dono de `profile` (via `refreshProfile()`); `useProfileData` detém sessões resumidas e metas atuais; cada seção detém apenas seu estado de formulário. | `AuthContext` mistura estado de autenticação com mutações de domínio e cache de avatar. | `profile` acopla queries pesadas de `progress` e expõe URLs públicas de avatar. |
| Cost | Isolamento limpo sem tocar `AuthContext.tsx` (`Ask first`); requer deploy de 1 Edge Function e 1 bucket privado no Supabase em `S0`. | Viola fronteira `Ask first` de `src/features/auth/`, validação de senha contornável no client e SQL direto não limpa blobs físicos do Storage. | Quebra padrão de privacidade de `course-covers` e acopla módulos independentes. |

**Chosen:** Shape A, pelos princípios **P1** (menor mudança que atinge o objetivo sem alterar `AuthContext` nem `database.ts`), **P2** (tipos e contratos explícitos por seção), **P3** (validação de arquivo/formulário na fronteira e validação de senha/exclusão no servidor) e **P6** (separação clara de arquivos para trabalho paralelo).

### Core types and contract

- `src/features/profile/types.ts`: `ProfileSummaryStats`, `CurrentStudyGoals`, `ProfilePageData`, `UpdatePersonalInfoInput`, `UpdateStudyGoalsInput`, `DeleteAccountResult`, e contratos de props para `ProfileSummaryCard`, `PersonalInfoSection`, `StudyGoalsSection`, `AccountSecuritySection` e `DeleteAccountModal`.
- `src/features/profile/schemas.ts`: `AVATAR_ALLOWED_TYPES` (`image/jpeg`, `image/png`, `image/webp`), `AVATAR_MAX_BYTES` (`2 * 1024 * 1024`), `validateAvatarFile`, `personalInfoSchema` (`fullName` 2..100 chars após trim; `timezone` não vazio e válido), `studyGoalsSchema` (`dailyHoursGoal` `0.5..16`, `weeklyDaysGoal` inteiro `1..7`, `weeklyHoursGoal` `0.5..112`, coerência `weeklyHoursGoal >= dailyHoursGoal` e `weeklyHoursGoal <= weeklyDaysGoal * 16`), `deleteAccountSchema` (`password` obrigatório).
- `src/features/profile/utils.ts`: `getInitials`, `formatMemberSincePt`, `formatTotalStudiedLabel`, `computeLongestConsecutiveStreak`, `computeProfileSummaryStats`, `getTimezoneOptions`, `hasStudyGoalsChanged`.
- `src/features/profile/avatar.ts`: `AVATAR_BUCKET = 'avatars'`, `AVATAR_SIGNED_URL_TTL_SECONDS = 3600`, `getSignedAvatarUrl`, `invalidateAvatarUrlCache`, `useSignedAvatarUrl`.
- `src/features/profile/api.ts`:
  - `fetchProfilePageData()`: consulta paginada (`.range()`) em `study_sessions` (`id, session_date, duration_minutes`, `.eq('status', 'completed').is('deleted_at', null)`) + view `current_study_goals` (`daily_hours_goal, weekly_days_goal, weekly_hours_goal, valid_from`).
  - `updatePersonalInfo(userId, input)`: atualiza `profiles.full_name` e `profiles.timezone` com seleção explícita de colunas (nunca envia `email`).
  - `uploadProfileAvatar(userId, file, currentAvatarPath)`: envia para `${userId}/avatar-${Date.now()}.${ext}` no bucket `avatars`, atualiza `profiles.avatar_path` e remove arquivo anterior em best-effort.
  - `removeProfileAvatar(userId, currentAvatarPath)`: limpa `profiles.avatar_path = null` e remove arquivo anterior em best-effort.
  - `updateStudyGoals(input)`: invoca RPC `set_study_goals(p_daily_hours, p_weekly_days, p_weekly_hours)`.
  - `deleteAccount(password)`: invoca Edge Function `delete-account` com `{ password }`, tratando `invalid_password` e erros de rede em PT-BR.
- `supabase/functions/delete-account/index.ts`: recebe `POST { password }` com `Authorization: Bearer <jwt>`, valida usuário via `auth.getUser()`, valida senha atual via `signInWithPassword` em client anon, remove recursivamente objetos em `avatars/<userId>` e `course-covers/<userId>`, remove registros nas tabelas do usuário em ordem segura de FKs (`study_sessions`, `activities`, `courses`, `goals`, `study_goal_history`, `user_settings`, `profiles`) e exclui o usuário via `auth.admin.deleteUser(userId)`.

**Mapeamento de regras do PRD por arquivo:**
- `R1` → `src/app/router.tsx` (`PrivateRoute`), `src/features/profile/api.ts`, políticas RLS no Supabase, `supabase/functions/delete-account/index.ts`
- `R2`, `R4` → `src/features/profile/schemas.ts` (`personalInfoSchema`), `src/features/profile/components/PersonalInfoSection.tsx`
- `R3` → `src/features/profile/components/PersonalInfoSection.tsx` (e-mail `disabled`/somente leitura), `src/features/profile/api.ts` (nunca envia e-mail)
- `R5` → `src/features/profile/schemas.ts` (`validateAvatarFile`), `src/features/profile/api.ts` (`uploadProfileAvatar`, `removeProfileAvatar`), `src/features/profile/avatar.ts`, `src/components/UserAvatar.tsx`, `src/features/profile/components/ProfileSummaryCard.tsx`, políticas do bucket `avatars`
- `R6` → `src/features/profile/schemas.ts` (`studyGoalsSchema`), `src/features/profile/components/StudyGoalsSection.tsx`
- `R7` → `src/features/profile/api.ts` (`updateStudyGoals` via RPC `set_study_goals`), `src/features/profile/utils.ts` (`hasStudyGoalsChanged`)
- `R8` → `src/features/profile/pages/ProfileSettingsPage.tsx`, `PersonalInfoSection.tsx`, `StudyGoalsSection.tsx`, `ProfileSummaryCard.tsx`, `src/components/Sidebar.tsx` + `UserAvatar.tsx` (sincronizados via `useAuth().refreshProfile()` + `avatar_path` versionado)
- `R9` → `src/features/profile/api.ts`, `src/features/profile/utils.ts` (`computeProfileSummaryStats`, `computeLongestConsecutiveStreak`, `formatMemberSincePt`, `formatTotalStudiedLabel`), `src/features/profile/components/ProfileSummaryCard.tsx`
- `R10` → `src/features/profile/schemas.ts` (`deleteAccountSchema`), `src/features/profile/components/DeleteAccountModal.tsx`, `supabase/functions/delete-account/index.ts`
- `R11` → `supabase/functions/delete-account/index.ts`, `src/features/profile/api.ts` (`deleteAccount`), `src/features/profile/components/AccountSecuritySection.tsx` (encerra sessão e redireciona para `/login`)
- `R12` → `src/features/profile/pages/ProfileSettingsPage.tsx`, `PersonalInfoSection.tsx`, `AccountSecuritySection.tsx` (omissão explícita de Preferências, Foco atual e Alterar senha)

### Boundaries

- **`src/features/profile/schemas.ts` (P3):** valida entradas de formulários (`personalInfoSchema`, `studyGoalsSchema`, `deleteAccountSchema`) e arquivos de avatar (`validateAvatarFile`).
- **`src/features/profile/api.ts` (P3):** única fronteira cliente ↔ Supabase Postgres/Storage/Functions; usa seleção explícita de colunas, paginação `.range()` e traduz erros para PT-BR (inclusive `'Failed to fetch'`).
- **`supabase/functions/delete-account/index.ts` (P3):** única fronteira autenticada no servidor para verificar JWT, validar senha atual e executar exclusão irreversível no Storage, Postgres e Auth.

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Mecanismo de exclusão permanente de conta (`R10`, `R11`): Edge Function `delete-account` vs. RPC SQL `SECURITY DEFINER` | yes | plan + [ADR 001](adr/001-account-deletion-edge-function.md) (`prj-challenge` não instalado) | Edge Function `delete-account` com validação de JWT e senha no servidor, limpeza de Storage via API e `auth.admin.deleteUser` (P3). |
| D2 | Armazenamento e sincronização de avatar (`R5`, `R8`): bucket privado `avatars` com path versionado + `UserAvatar` vs. bucket público + estado no `AuthContext` | yes | plan + [ADR 002](adr/002-private-avatars-bucket-versioned-path.md) (`prj-challenge` não instalado) | Bucket privado `avatars` (URL assinada 3600s), path `${userId}/avatar-${timestamp}.${ext}` e `UserAvatar` compartilhado sem alterar `AuthContext` (P1, P2, P6). |
| D3 | Caminho da rota única da tela (premissa não confirmada do PRD) | no | plan (confirmado pelo usuário em 2026-12-24) | `/perfil` dentro de `AppLayout` sob `PrivateRoute`, alinhado ao padrão de rotas curtas em português (`/objetivos`, `/cursos`, `/planejamento`, `/sessoes`, `/progresso`). |
| D4 | Botão `Sair da conta` e link do perfil no rodapé da `Sidebar.tsx` | no | plan | Adicionar `Sair da conta` acima do rodapé da `Sidebar` (conforme Paper e PRD) e converter o card do rodapé em `NavLink` para `/perfil` com `UserAvatar` e subtítulo `Perfil e configurações`. |
| D5 | Fonte de fusos horários (`R4`) | no | plan | Usar `Intl.supportedValuesOf('timeZone')` (417 fusos nativos) com fallback estático de fusos brasileiros/comuns, sem nova dependência (P1). |
| D6 | Critério de lint diante de erros pré-existentes no repositório | no | plan | Exigir `npx eslint` com 0 erros/warnings nos arquivos tocados pela tarefa e `npm run build` verde; não alterar `AuthContext.tsx` nem `button.tsx`. |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1, R9, R12 | Acessar `/perfil` deslogado; depois autenticar e clicar no card do rodapé da barra lateral | Deslogado redireciona para `/login`; logado abre **Perfil e configurações** com card de resumo (`Total estudado`, `Sessões`, `Maior sequência`, `Membro desde`), e não há seção **Preferências**, campo **Foco atual** nem botão **Alterar senha**. |
| AC-02 | R2, R3, R4, R8 | Em **Informações pessoais**, verificar **E-mail** bloqueado, tentar salvar nome com 1 caractere e depois salvar nome válido e fuso horário | E-mail aparece somente leitura; nome inválido exibe erro em PT-BR e bloqueia envio; salvamento válido mostra confirmação, atualiza nome no card e na barra lateral imediatamente e persiste após reload sem alterar rascunhos de Metas de estudo. |
| AC-03 | R5, R8 | No card de resumo, tentar enviar arquivo `.txt` ou > 2 MB, depois enviar imagem válida (PNG/JPG/WebP ≤ 2 MB) e por fim remover a foto | Arquivo inválido exibe erro claro em PT-BR mantendo estado anterior; envio válido exibe a foto imediatamente no card e na barra lateral (persistindo após reload); remoção volta para as iniciais do nome em ambos os lugares. |
| AC-04 | R9 | Abrir `/perfil` com uma conta sem sessões concluídas | Card de resumo exibe `0h`, `0` e `0 dias` sem `NaN` ou mensagem de erro. |
| AC-05 | R6, R8 | Em **Metas de estudo**, testar valores inválidos (`0` ou `8` dias/semana; horas semanais menores que a diária) e depois salvar metas válidas | Valores inválidos bloqueiam envio com erro em PT-BR no campo; valores válidos salvam com confirmação, persistem após reload sem afetar rascunhos de Informações pessoais; clicar novamente sem alterações não duplica nem falha. |
| AC-06 | R7 | Alterar as metas em `/perfil`, abrir `/progresso` e navegar para uma semana passada | A semana passada no Progresso mantém o cálculo usando a meta histórica vigente naquela semana, enquanto o período atual/futuro reflete a nova meta. |
| AC-07 | R10, R12 | Em **Segurança e conta**, clicar em **Excluir conta**, testar senha vazia e senha incorreta, e cancelar com **Manter minha conta** | Modal **Excluir sua conta?** abre com aviso de irreversibilidade e contagem real de sessões/tempo (sem citar "biblioteca"); senha vazia/incorreta bloqueia e exibe erro no modal; **Manter minha conta** fecha o modal, limpa a senha e mantém a conta intacta. |
| AC-08 | R10, R11 | Em uma **conta descartável de teste** (com dados criados), abrir o modal **Excluir sua conta?**, informar a senha atual correta e clicar em **Sim, excluir conta permanentemente** | Sessão é encerrada com redirecionamento imediato para `/login`, e nova tentativa de login com o mesmo e-mail/senha falha (conta removida permanentemente). |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Infra Supabase (`delete-account` + bucket `avatars`/RLS), fundação `src/features/profile/`, `UserAvatar`, `Sidebar`, rota `/perfil` e shell `ProfileSettingsPage` | `supabase/functions/delete-account/index.ts`, `src/features/profile/types.ts`, `src/features/profile/schemas.ts`, `src/features/profile/utils.ts`, `src/features/profile/avatar.ts`, `src/features/profile/api.ts`, `src/features/profile/hooks/useProfileData.ts`, `src/components/UserAvatar.tsx`, `src/components/Sidebar.tsx`, `src/app/router.tsx`, `src/features/profile/pages/ProfileSettingsPage.tsx` (e stubs iniciais dos 4 componentes de seção) | — | blocking | — | done |
| S1 | UI do card de resumo (com upload/remoção de avatar) e seção **Informações pessoais** | `src/features/profile/components/ProfileSummaryCard.tsx`, `src/features/profile/components/PersonalInfoSection.tsx` | S0 | A | AC-01, AC-02, AC-03, AC-04 | done |
| S2 | UI da seção **Metas de estudo** com validação e salvamento versionado | `src/features/profile/components/StudyGoalsSection.tsx` | S0 | A | AC-05, AC-06 | done |
| S3 | UI da seção **Segurança e conta** e modal **Excluir sua conta?** | `src/features/profile/components/AccountSecuritySection.tsx`, `src/features/profile/components/DeleteAccountModal.tsx` | S0 | A | AC-07, AC-08 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/components/UserAvatar.tsx` | S0 | S1, S2 e S3 não editam esses arquivos. |
| `src/features/profile/{types,schemas,utils,avatar,api}.ts`, `hooks/useProfileData.ts`, `pages/ProfileSettingsPage.tsx` | S0 | S1, S2 e S3 apenas consomem esses contratos e props. |
| `supabase/functions/delete-account/index.ts` e setup no Dashboard Supabase | S0 | S1, S2 e S3 não alteram infra Supabase. |
| `src/features/auth/*`, `src/types/database.ts`, `package.json`, `package-lock.json` | nenhum (read-only) | Não editar. |

## Approval

- [x] Approved by the user on 2026-12-24

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
