# ADR 001: Sincronização atômica entre Sessões de estudo e Livros via RPCs Postgres

Status: accepted

## Context

As regras R11 e R12 exigem que concluir, editar ou excluir uma sessão de estudo vinculada a um livro atualize `current_page`, estante (`status`) e datas (`started_at`, `finished_at`) do livro de forma consistente, inclusive ao trocar o livro vinculado ou reduzir `pages_read` abaixo do total de páginas.

## Options considered

1. **RPCs atômicas no Postgres (`start_study_session`, `complete_study_session`, `update_study_session`, `soft_delete_study_session`)**: toda a leitura do estado anterior da sessão e atualização do(s) livro(s) ocorre em uma única transação no banco.
2. **Orquestração no cliente em múltiplas chamadas**: o frontend lê a sessão, atualiza `study_sessions` e depois faz `update` separado em `books`.
3. **Triggers genéricos em `study_sessions`**: lógica implícita em trigger SQL difícil de rastrear e depurar.

## Decision

Adotar a **Opção 1 (RPCs atômicas no Postgres)**, seguindo o princípio **P2 (formato dos dados antes da lógica)** e **P1 (menor mudança)**, pois a Mira já centraliza mutações compostas de sessões em RPCs (`src/features/sessions/api.ts`).

## Consequences

- Elimina falhas parciais e condições de corrida entre sessão e livro.
- Exige atualização das RPCs no Supabase Dashboard durante `S0` e tipagem correspondente em `src/types/database.ts`.
