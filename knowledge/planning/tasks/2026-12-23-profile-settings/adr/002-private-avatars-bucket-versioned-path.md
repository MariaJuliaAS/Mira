# ADR 002: Bucket privado `avatars` com path versionado e componente `UserAvatar`

Status: accepted

## Context

As regras `R5` e `R8` do [prd.md](../prd.md) exigem upload, troca e remoção imediata da foto de perfil (JPG, PNG ou WebP até 2 MB), com exibição em dois lugares simultaneamente: no **card de resumo** da tela de Perfil e Configurações e no rodapé da **Sidebar**. Além disso, `AGENTS.md` marca `src/features/auth/` (onde vive `AuthContext.tsx`) como área sensível (`Ask first`), e `AuthContext.tsx` possui erros de lint pré-existentes.

*Nota: `prj-challenge` não está instalado neste ambiente; os trade-offs foram avaliados diretamente neste ADR.*

## Options considered

1. **Opção 1 — Bucket privado `avatars` com URL assinada + path versionado + `UserAvatar`:**
   - Segue exatamente o padrão já existente em `src/features/courses/api.ts` (`COVER_BUCKET = 'course-covers'`, URL assinada com TTL de 3600s).
   - Cada upload grava em `${userId}/avatar-${Date.now()}.${ext}`, atualiza `profiles.avatar_path` e remove o arquivo anterior em best-effort.
   - Um utilitário `src/features/profile/avatar.ts` resolve e faz cache em memória da URL assinada por `avatar_path`, consumido pelo componente compartilhado `src/components/UserAvatar.tsx` (usado tanto na `Sidebar` quanto no `ProfileSummaryCard`).
   - Como `avatar_path` muda a cada troca/remoção, chamar `useAuth().refreshProfile()` atualiza automaticamente ambos os componentes sem cache stale de imagem e sem tocar em `AuthContext.tsx`.
2. **Opção 2 — Bucket público `avatars` com path fixo + estado de cache-busting no `AuthContext`:**
   - Exporia URLs públicas permanentes para fotos de usuários (divergindo do padrão privado de `course-covers`) e exigiria editar `AuthContext.tsx` para propagar versão/timestamp entre `ProfileSummaryCard` e `Sidebar`.

## Decision

Adotar a **Opção 1 (bucket privado `avatars` com path versionado e `UserAvatar`)**, pelos princípios **P1** (menor mudança que reutiliza o padrão de Storage já validado em `courses/api.ts` sem alterar `AuthContext.tsx`), **P2** (`avatar_path` é a única fonte de verdade do avatar) e **P6** (isolamento em `src/features/profile/avatar.ts` e `src/components/UserAvatar.tsx`).

## Consequences

- `S0` deve provisionar o bucket privado `avatars` (limite 2 MB; MIME types `image/jpeg`, `image/png`, `image/webp`) e suas políticas RLS em `storage.objects` restritas à pasta `${auth.uid()}/*` no Dashboard da Supabase.
- `AuthContext.tsx` e `src/types/database.ts` permanecem intocados.
- Em caso de falha na remoção do arquivo antigo no Storage após upload bem-sucedido do novo, o erro é ignorado em best-effort para não bloquear a atualização já salva no perfil.
