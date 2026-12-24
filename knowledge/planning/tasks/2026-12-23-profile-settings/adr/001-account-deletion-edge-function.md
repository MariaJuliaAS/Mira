# ADR 001: Exclusão permanente de conta via Edge Function `delete-account`

Status: accepted

## Context

As regras `R10` e `R11` do [prd.md](../prd.md) exigem que a exclusão da conta:
1. Valide explicitamente a senha atual do usuário antes de apagar qualquer dado (`R10`);
2. Remova permanentemente e de forma imediata todos os dados vinculados no banco (`profiles`, `goals`, `courses`, `activities`, `study_sessions` — incluindo eventual sessão ativa —, `study_goal_history`, `user_settings`), os arquivos físicos do Supabase Storage (`avatars` e `course-covers`) e o próprio registro do usuário no Supabase Auth (`R11`).

O cliente frontend (`@supabase/supabase-js` com chave pública `publishable/anon`) não possui permissão para chamar `supabase.auth.admin.deleteUser(...)`, e uma função SQL `SECURITY DEFINER` no Postgres não consegue validar a senha do usuário contra o GoTrue/Auth nem apagar arquivos físicos nos buckets do Storage.

*Nota: `prj-challenge` não está instalado neste ambiente; os trade-offs foram avaliados diretamente neste ADR.*

## Options considered

1. **Opção 1 — Edge Function `supabase/functions/delete-account/index.ts`:**
   - Recebe `POST { password }` com `Authorization: Bearer <jwt>`.
   - Valida a identidade do chamador via `supabaseAdmin.auth.getUser(jwt)`.
   - Valida a senha atual no servidor tentando autenticar com um client anon (`signInWithPassword({ email, password })`); se falhar por credencial inválida, retorna HTTP `401` (`code: 'invalid_password'`) sem tocar em nenhum dado.
   - Lista e remove recursivamente os arquivos do usuário nos buckets `avatars` e `course-covers`.
   - Remove os registros do usuário nas tabelas de domínio e em `profiles`, e executa `supabaseAdmin.auth.admin.deleteUser(userId)`.
2. **Opção 2 — RPC SQL `SECURITY DEFINER` + validação de senha no cliente + limpeza de Storage no cliente:**
   - O cliente chamaria `signInWithPassword` para "confirmar" a senha e depois chamaria uma RPC SQL para apagar tabelas e `auth.users`.
   - Fragilidades: a validação de senha pode ser contornada chamando a RPC diretamente; se o cliente cair entre apagar o Storage e apagar o banco, ficam dados órfãos; `DELETE FROM auth.users` direto via SQL acopla o código a tabelas internas do schema `auth` da Supabase.

## Decision

Adotar a **Opção 1 (Edge Function `delete-account`)**, pelos princípios **P3** (validar entrada e senha na fronteira confiável do servidor) e **P4** (usar a API oficial `auth.admin.deleteUser` e Storage API em vez de manipular tabelas internas de `auth`).

## Consequences

- `S0` cria `supabase/functions/delete-account/index.ts` e realiza o deploy da função no projeto Supabase (usando as variáveis `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` já injetadas pelo runtime de Edge Functions da Supabase).
- Nenhuma alteração em `src/types/database.ts` nem em `src/features/auth/` é necessária.
- Após `deleteAccount()` retornar sucesso, o frontend encerra a sessão local (tratando eventual erro de `signOut` caso o usuário já tenha sido invalidado) e redireciona para `/login`.
