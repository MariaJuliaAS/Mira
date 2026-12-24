# ADR 002: Bucket privado dedicado `book-covers` no Supabase Storage

Status: accepted

## Context

A regra R4 permite upload opcional de capa de livro (JPG, PNG ou WebP até 2 MB) e a regra R13 exige remoção das capas do usuário ao excluir o livro ou a conta. Hoje a Mira possui o bucket `course-covers` para capas de cursos.

## Options considered

1. **Bucket privado dedicado `book-covers`**: bucket separado com políticas RLS `<userId>/*`, limite de 2 MB e URLs assinadas (TTL 3600s), espelhando `course-covers` e `avatars`.
2. **Reutilizar o bucket `course-covers`**: armazenar capas de livros junto com capas de cursos usando prefixos diferentes.

## Decision

Adotar a **Opção 1 (bucket privado dedicado `book-covers`)**, seguindo o princípio **P6 (separar antes de compartilhar)**, mantendo isolamento de domínio, RLS e limpeza na Edge Function `delete-account`.

## Consequences

- `S0` cria o bucket `book-covers` no script/setup do Supabase e adiciona `removeUserBucketFiles(adminClient, 'book-covers', user.id)` em `supabase/functions/delete-account/index.ts`.
- Nenhuma interferência com o módulo de Cursos.
