# S0: Fundação de Perfil, Infra Supabase, Rota `/perfil` e Sidebar

## Goal

Provisionar a infraestrutura Supabase (`avatars` bucket + RLS, validação de `profiles` UPDATE / `set_study_goals` e Edge Function `delete-account`), criar a camada de domínio `src/features/profile/`, o componente compartilhado `UserAvatar`, atualizar a `Sidebar` (link para `/perfil` e botão `Sair da conta`) e registrar a rota `/perfil` com `ProfileSettingsPage` (usando stubs iniciais para as 4 seções para manter o build verde).

## Rules covered

- `R1` (acesso autenticado em `/perfil` via `PrivateRoute` e isolamento por usuário)
- `R3` (contrato da API nunca envia e-mail em `updatePersonalInfo`)
- `R5`, `R8` (contratos de upload/remoção de avatar e sincronização via `refreshProfile()` + `UserAvatar`)
- `R6`, `R7` (validação `studyGoalsSchema` e chamada à RPC `set_study_goals`)
- `R9` (consulta paginada de sessões concluídas e cálculo puro de resumo e maior sequência)
- `R10`, `R11` (Edge Function `delete-account` e contrato cliente `deleteAccount`)

## Owns

- `supabase/functions/delete-account/index.ts` (criar): Edge Function em Deno/TypeScript que valida JWT, verifica senha atual via client anon `signInWithPassword`, limpa objetos de `avatars/<userId>` e `course-covers/<userId>`, remove linhas do usuário nas tabelas de domínio e `profiles`, e chama `auth.admin.deleteUser(userId)`.
- `src/features/profile/types.ts` (criar): tipos de domínio e contratos de props para `ProfileSummaryCard`, `PersonalInfoSection`, `StudyGoalsSection`, `AccountSecuritySection` e `DeleteAccountModal`.
- `src/features/profile/schemas.ts` (criar): `AVATAR_ALLOWED_TYPES`, `AVATAR_MAX_BYTES`, `validateAvatarFile`, `personalInfoSchema`, `studyGoalsSchema`, `deleteAccountSchema`.
- `src/features/profile/utils.ts` (criar): `getInitials`, `formatMemberSincePt`, `formatTotalStudiedLabel`, `computeLongestConsecutiveStreak`, `computeProfileSummaryStats`, `getTimezoneOptions`, `hasStudyGoalsChanged`.
- `src/features/profile/avatar.ts` (criar): `AVATAR_BUCKET`, `getSignedAvatarUrl`, `invalidateAvatarUrlCache`, `useSignedAvatarUrl`.
- `src/features/profile/api.ts` (criar): `fetchProfilePageData`, `updatePersonalInfo`, `uploadProfileAvatar`, `removeProfileAvatar`, `updateStudyGoals`, `deleteAccount`, com seleção explícita de colunas e erros traduzidos para PT-BR.
- `src/features/profile/hooks/useProfileData.ts` (criar): hook que carrega `ProfilePageData` (`sessionsSummary`, `currentGoals`, `loading`, `error`, `reload`) e expõe estado pronto para as seções.
- `src/components/UserAvatar.tsx` (criar): avatar reutilizável que exibe foto assinada (via `useSignedAvatarUrl`) ou iniciais do nome em círculo `--butter-500`.
- `src/components/Sidebar.tsx` (alterar): adicionar botão `Sair da conta` (chama `useAuth().signOut()`) acima do rodapé do perfil; transformar o card do rodapé em `NavLink` para `/perfil` usando `UserAvatar`, nome completo e subtítulo `Perfil e configurações`, com destaque ativo `--butter-500`.
- `src/app/router.tsx` (alterar): registrar `{ path: '/perfil', element: <ProfileSettingsPage /> }` dentro de `AppLayout.children`.
- `src/features/profile/pages/ProfileSettingsPage.tsx` (criar): shell da tela com cabeçalho (`Perfil e configurações` / `Gerencie seus dados pessoais, metas de estudo e segurança da conta.`), tratamento de loading/erro inicial e composição das 4 seções.
- Stubs iniciais mínimos (`return null`) em `src/features/profile/components/{ProfileSummaryCard,PersonalInfoSection,StudyGoalsSection,AccountSecuritySection}.tsx` apenas para manter `tsc -b` e `vite build` verdes ao fim de `S0` (cada arquivo será preenchido por `S1`, `S2` e `S3`).
- `knowledge/planning/tasks/2026-12-23-profile-settings/evidence/S0-supabase-setup.txt` (criar): registro das verificações remotas no Supabase.

## Must not touch

- `src/features/auth/*`
- `src/types/database.ts`
- `package.json` / `package-lock.json`
- `src/components/ui/*`

## In scope / Out of scope

**In scope**
- Provisionar bucket privado `avatars` no Supabase Storage (2 MB, `image/jpeg`, `image/png`, `image/webp`) e políticas RLS em `storage.objects` (`(storage.foldername(name))[1] = auth.uid()::text`).
- Confirmar RLS de `UPDATE` em `public.profiles` e comportamento da RPC `set_study_goals` (inclusive múltiplas chamadas no mesmo dia).
- Implementar e fazer deploy da Edge Function `delete-account`.
- Implementar toda a lógica pura, contratos, API, `UserAvatar`, `Sidebar` e rota `/perfil`.

**Out of scope**
- UI final dos cards/formulários de `ProfileSummaryCard`, `PersonalInfoSection`, `StudyGoalsSection`, `AccountSecuritySection` e `DeleteAccountModal` (pertencem a `S1`, `S2` e `S3`).

## Depends on

- Nenhuma (slice bloqueante inicial).

## Parallel group

- `blocking` (executa sozinha antes de `S1`, `S2` e `S3`).

## Contracts it uses or exposes

### SQL de setup do Storage e verificação (executar no SQL Editor da Supabase se ainda não existir)

```sql
-- 1. Criar bucket privado avatars (2 MB, JPG/PNG/WebP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  false,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Políticas RLS em storage.objects para pasta do próprio usuário (<user_id>/*)
DROP POLICY IF EXISTS "avatars_select_own" ON storage.objects;
CREATE POLICY "avatars_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_insert_own" ON storage.objects;
CREATE POLICY "avatars_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_update_own" ON storage.objects;
CREATE POLICY "avatars_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_delete_own" ON storage.objects;
CREATE POLICY "avatars_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
```

### Contratos principais exportados para `S1`, `S2` e `S3`

- `ProfileSummaryCardProps`: `{ profile: Profile; email: string; stats: ProfileSummaryStats; onProfileUpdated: () => Promise<void> }`
- `PersonalInfoSectionProps`: `{ profile: Profile; email: string; onProfileUpdated: () => Promise<void> }`
- `StudyGoalsSectionProps`: `{ initialGoals: CurrentStudyGoals | null; onGoalsUpdated: () => Promise<void> }`
- `AccountSecuritySectionProps`: `{ summaryStats: ProfileSummaryStats }`
- `DeleteAccountModalProps`: `{ open: boolean; onClose: () => void; summaryStats: ProfileSummaryStats }`

## Acceptance criteria

- Esta slice é bloqueante e não possui `AC` visual próprio; suas entregas são validadas pelo checklist técnico abaixo e pelos `AC-01`..`AC-08` nas slices `S1`–`S3`.

## Definition of done

- Bucket `avatars`, políticas RLS, `profiles` UPDATE, `set_study_goals` e Edge Function `delete-account` verificados e documentados em `evidence/S0-supabase-setup.txt`.
- `npx tsc -b --noEmit`, `npm run build` e `npx eslint src/features/profile src/components/UserAvatar.tsx src/components/Sidebar.tsx src/app/router.tsx` passam com 0 erros/warnings.
- Nenhum arquivo fora de `Owns` alterado.
