# S3: Seção Segurança e conta e Modal de exclusão de conta

## Goal

Implementar os componentes `AccountSecuritySection` (bloco de exclusão definitiva de conta, omitindo o botão **Alterar senha**) e `DeleteAccountModal` (modal **Excluir sua conta?** com resumo real de impacto, validação de senha atual no servidor, cancelamento seguro e redirecionamento para `/login` após exclusão).

## Rules covered

- `R10`, `R11`, `R12`

## Owns

- `src/features/profile/components/AccountSecuritySection.tsx` (implementar UI completa substituindo o stub de `S0`)
- `src/features/profile/components/DeleteAccountModal.tsx` (implementar UI completa substituindo o stub de `S0`)

## Must not touch

- `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/components/UserAvatar.tsx`
- `src/features/profile/{types,schemas,utils,avatar,api}.ts`, `hooks/useProfileData.ts`, `pages/ProfileSettingsPage.tsx`
- `src/features/profile/components/ProfileSummaryCard.tsx`, `PersonalInfoSection.tsx`, `StudyGoalsSection.tsx`
- `src/features/auth/*`, `src/types/database.ts`, `package.json`

## In scope / Out of scope

**In scope**
- Seção **Segurança e conta** em layout 2 colunas no desktop (título + descrição *"Encerramento definitivo da conta."* à esquerda; bloco vermelho claro `--danger-bg` com título **Excluir minha conta**, texto *"Remove permanentemente seus objetivos, cursos, atividades e histórico de sessões."* e botão secundário destrutivo **Excluir conta** à direita).
- Modal **Excluir sua conta?** reutilizando `src/components/ui/modal.tsx` (`max-w-[480px]`):
  - Ícone de alerta em círculo `60px` `--danger-bg` com traço `--danger`.
  - Título Bricolage 800 `Excluir sua conta?`.
  - Texto explicativo citando apenas módulos existentes e valores reais do usuário (`objetivos, cursos, atividades e N sessão(ões) (total)` — sem mencionar "biblioteca"), formatando corretamente quando houver `0 sessões`.
  - Campo **Digite sua senha para confirmar** (`type="password"`, placeholder `Sua senha atual`), validado com `deleteAccountSchema`.
  - Botão primário `--butter-500` **Manter minha conta** (altura `52px`, fecha o modal e limpa a senha/erros) acima do botão destrutivo **Sim, excluir conta permanentemente** (altura `52px`, texto `--danger`).
  - Ao confirmar: chama `deleteAccount(password)`; se retornar erro (senha incorreta ou falha), exibe alerta no próprio modal mantendo a conta intacta; se concluir, encerra a sessão local (chamando `supabase.auth.signOut()` / `useAuth().signOut()` com tratamento resiliente caso a sessão já tenha sido invalidada no servidor) e navega para `/login` com `replace: true`.

**Out of scope**
- Botão ou fluxo de **Alterar senha** (`R12`).
- Menção a "biblioteca" no texto do modal (`R10`).

## Depends on

- `S0`

## Parallel group

- `Group A` (executa em paralelo com `S1` e `S2`, sem arquivos em comum).

## Contracts it uses or exposes

- Consome de `S0`: `AccountSecuritySectionProps`, `DeleteAccountModalProps` (`types.ts`), `deleteAccountSchema` (`schemas.ts`), `deleteAccount` (`api.ts`), `formatTotalStudiedLabel` (`utils.ts`), `Modal` (`src/components/ui/modal.tsx`), `useAuth().signOut` (`src/features/auth/context/AuthContext.tsx`).

## Acceptance criteria

- **AC-07 (`R10, R12`):** Na seção **Segurança e conta** (sem botão Alterar senha), clicar em **Excluir conta**, testar envio com senha vazia e com senha incorreta, e cancelar com **Manter minha conta** (ou `Esc`). **Pass when:** modal exibe texto de irreversibilidade com contagem real de sessões/horas sem citar "biblioteca"; senha vazia/incorreta bloqueia e exibe mensagem de erro no modal; cancelar fecha o modal, limpa a senha e mantém a conta intacta.
- **AC-08 (`R10, R11`):** Usando uma **conta descartável de teste** (com dados criados), abrir o modal **Excluir sua conta?**, informar a senha atual correta e clicar em **Sim, excluir conta permanentemente**. **Pass when:** usuário é redirecionado imediatamente para `/login` com sessão encerrada, e nova tentativa de login com o mesmo e-mail e senha falha.

## Definition of done

- `AC-07` e `AC-08` verificáveis na interface real.
- `npx tsc -b --noEmit`, `npm run build` e `npx eslint src/features/profile/components/AccountSecuritySection.tsx src/features/profile/components/DeleteAccountModal.tsx` passam com 0 erros/warnings.
- Nenhum arquivo fora de `Owns` alterado.
