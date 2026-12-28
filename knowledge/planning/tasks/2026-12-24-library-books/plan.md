# Plan: Minha Biblioteca

> Written by `prj-design` (or `prj-bugfix` for a bug), approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `building` · PRD: `prd.md` · Date: 2026-12-24

## Goal

Implementar o módulo **Minha biblioteca** (estantes `Quero ler`, `Lendo`, `Já li`, detalhes, capa/cor, avaliação, anotações), vínculos com Objetivos/Cursos, sincronização de `pages_read` com Sessões de estudo, evolução da leitura em `/progresso` e limpeza na exclusão de conta, mantendo a menor superfície de mudança necessária (P1).

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/data.md § Goal, Course, StudySession, Account Deletion` | `Goals` e `Courses` usam soft delete (`deleted_at`) e RPCs; `StudySession` tem `pages_read` e vínculo opcional a `Goal`/`Course`/`Activity`; `delete-account` limpa Storage e tabelas do usuário | yes: `src/features/courses/api.ts:1-120`, `src/features/sessions/api.ts:1-426`, `supabase/functions/delete-account/index.ts:75-100` |
| `knowledge/architecture/exports.md § UI routes` | Rotas autenticadas ficam em `AppLayout` dentro de `src/app/router.tsx` e itens da barra lateral em `src/components/Sidebar.tsx`; não há rota `/biblioteca` hoje | yes: `src/app/router.tsx:35-65`, `src/components/Sidebar.tsx:18-25` |
| `knowledge/architecture/dependencies.md § Datastores` | Capas de cursos usam bucket `course-covers` com URLs assinadas (TTL 3600s) | yes: `src/features/courses/api.ts:13-48` |
| `knowledge/glossary/terms.md § Progress` | `/progresso` consolida sessões concluídas em semanas Domingo–Sábado nas abas *Consistência e evolução* e *Desempenho e relatórios* | yes: `src/features/progress/pages/ProgressPage.tsx:1-120`, `src/features/progress/components/ConsistencyTab.tsx:1-380`, `src/features/progress/api.ts:1-129` |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Runtime Node 22.14 e npm 10.9 | `node -v; npm -v` | holds (`v22.14.0`, `10.9.2`) | none |
| TypeScript compila sem erros | `npx tsc --noEmit` | holds (exit 0) | none |
| ESLint passa no repositório | `npm run lint` | false: 3 erros pré-existentes (`src/components/ui/button.tsx:57`, `src/features/auth/context/AuthContext.tsx:66,120`) e 3 warnings de `watch()` (`react-hooks/incompatible-library`) | Novos arquivos devem usar `useWatch` em vez de `watch()` e passar `npx eslint <arquivos modificados>` com 0 erros/warnings |
| Runner de testes configurado | Leitura de `package.json` | holds: sem script de testes | Verificação E2E na interface real + `tsc` + `eslint` + `vite build` |
| Supabase CLI / Migrations | `Get-Command supabase; Test-Path .env` + `knowledge/architecture/data.md § Migrations` | holds: sem `supabase` CLI local; `.env` presente; schema gerenciado via Supabase Dashboard | `S0` gera `sql/001-library-books.sql` para aplicação no Supabase Dashboard, cria bucket `book-covers` e regenera `src/types/database.ts` |

**Cannot verify here:** aplicação real do script SQL e deploy da Edge Function `delete-account` no projeto Supabase remoto (exige ação no Supabase Dashboard / deploy durante `S0`).

## Design

### Shapes considered

| | Shape A (Escolhida) | Shape B |
|---|---|---|
| Idea | Tabela `public.books` + `study_sessions.book_id` + bucket privado `book-covers` + RPCs Postgres atômicas + módulo `src/features/library/` | Orquestração de sincronização Livro ↔ Sessão em múltiplas chamadas no cliente + reuso do bucket `course-covers` |
| State owners | Postgres (RPCs atômicas) garante invariantes de `pages_read`, estantes e desvinculação; `src/features/library/` é dona dos contratos e UI de livros | Cliente coordena múltiplas mutações; Storage compartilhado entre cursos e livros |
| Cost | Exige atualizar/criar RPCs SQL em `S0`, mas elimina condições de corrida e falhas parciais | Risco de estado inconsistente se uma chamada falhar no meio e acoplamento entre cursos e livros |

**Chosen:** Shape A, porque garante atomicidade transacional para R10, R11 e R12 (P2), isola Storage por domínio (P6) e segue o padrão já estabelecido na Mira.

### Core types and contract

- **Schema SQL (`sql/001-library-books.sql`)**:
  - `public.books`: `id uuid pk`, `user_id uuid fk profiles(id)`, `goal_id uuid null fk goals(id)`, `course_id uuid null fk courses(id)`, `title text not null`, `author text null`, `status text not null check (status in ('want_to_read','reading','finished'))`, `total_pages int null check (total_pages > 0)`, `current_page int not null default 0 check (current_page >= 0)`, `cover_path text null`, `cover_color text not null`, `description text null`, `rating smallint null check (rating between 1 and 5)`, `notes text null`, `started_at date null`, `finished_at date null`, `deleted_at timestamptz null`, `created_at`, `updated_at`.
  - `public.study_sessions`: adicionar `book_id uuid null references public.books(id)`.
  - Bucket privado `book-covers` (2 MB, JPG/PNG/WebP, RLS `<userId>/*`).
- **RPCs Postgres**:
  - `soft_delete_book(p_book_id uuid) -> boolean`
  - `start_study_session(..., p_book_id uuid default null) -> study_sessions`
  - `complete_study_session(..., p_book_id uuid default null) -> study_sessions`
  - `update_study_session(p_session_id uuid, ..., p_book_id uuid default null) -> study_sessions` (aplica diferença de `pages_read` e troca de livro com transições R6/R12)
  - `soft_delete_study_session(p_session_id uuid) -> boolean` (desconta `pages_read` do livro vinculado conforme R12)
  - `soft_delete_goal` e `soft_delete_course`: limpam `books.goal_id` / `books.course_id` sem excluir livros (R10).
- **Mapeamento das regras**:
  - `R1, R2, R5` → `src/features/library/schemas.ts` + constraints SQL em `public.books`
  - `R3, R4, R6, R8` → `src/features/library/utils.ts`, `src/features/library/components/BookCover.tsx`, `src/features/library/api.ts`
  - `R7` → `src/features/library/pages/BookDetailPage.tsx` + `src/features/library/api.ts`
  - `R9, R10` → `src/features/library/components/LinkedBooksSection.tsx`, `src/features/goals/pages/GoalDetailPage.tsx`, `src/features/courses/pages/CourseDetailPage.tsx`, RPCs `soft_delete_goal`/`soft_delete_course`
  - `R11, R12` → RPCs `start_study_session`/`complete_study_session`/`update_study_session`/`soft_delete_study_session` + `src/features/sessions/`
  - `R13` → `src/features/library/components/DeleteBookModal.tsx`, `soft_delete_book`, `supabase/functions/delete-account/index.ts`
  - `R14` → `src/features/progress/api.ts`, `src/features/progress/utils/progress.ts`, `src/features/progress/components/ProgressCharts.tsx`, `src/features/progress/components/ConsistencyTab.tsx`

### Boundaries

- Validação Zod v4 na entrada dos formulários em `src/features/library/schemas.ts` e `src/features/sessions/schemas.ts` (P3).
- Validação de MIME (`image/jpeg`, `image/png`, `image/webp`) e tamanho (<= 2 MB) em `src/features/library/api.ts` antes do upload para `book-covers`.
- Validação transacional e RLS nas RPCs Postgres e em `supabase/functions/delete-account/index.ts`.

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Sincronização de `pages_read` entre sessões e livros via RPCs atômicas no Postgres | yes | plan (`adr/001-atomic-session-book-sync-rpcs.md`) | RPCs atômicas garantem consistência de `current_page`, estantes e datas sem falhas parciais |
| D2 | Bucket privado dedicado `book-covers` no Supabase Storage | yes | plan (`adr/002-dedicated-book-covers-bucket.md`) | Isola políticas RLS, limpeza de conta e organização por `<userId>/<bookId>/cover.<ext>` |
| D3 | Componente compartilhado `LinkedBooksSection` em `src/features/library/components/` | no | plan | Evita duplicação entre `GoalDetailPage` e `CourseDetailPage` |
| D4 | Bloco *Evolução da leitura* em `ConsistencyTab` alimentado por `sessions.pages_read` e `books.finished_at` | no | plan | Reutiliza `ProgressSnapshot` e granularidade semanal já existentes em `/progresso` |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1, R2, R3, R4 | Em `/biblioteca`, abrir modal de adicionar livro, tentar salvar sem título; depois salvar livro mínimo sem total de páginas e outro completo com cor/capa válida | Validação bloqueia título vazio; livro sem total exibe página atual sem barra/percentual; livro completo exibe capa ou ícone padrão com cor escolhida |
| AC-02 | R5, R6 | Nos detalhes do livro, atualizar página `> 0` em `Quero ler`, clicar em "Marcar como concluído", voltar para `Lendo` e voltar para `Quero ler`; testar data de conclusão `< data de início` | Estante, datas e página atual atualizam automaticamente conforme R6; data inválida é bloqueada com mensagem em português |
| AC-03 | R7, R8 | Avaliar livro com estrelas e limpar nota; salvar anotações; buscar por título/autor e filtrar por estante/objetivo/curso em `/biblioteca` | Estrelas e anotações persistem após recarregar; busca, filtros e ordenação por estante funcionam |
| AC-04 | R13 | Remover um livro via modal "Remover este livro?" após ter sido vinculado a uma sessão concluída | Livro some da biblioteca e das seções vinculadas; sessão concluída permanece intacta em `/sessoes` |
| AC-05 | R9, R10 | Vincular livro a um Curso (verificando autopreenchimento do Objetivo), abrir `GoalDetailPage` e `CourseDetailPage`, depois excluir o Curso | Livro aparece na seção "Livros vinculados" de Objetivo e Curso; após excluir o Curso, livro continua na biblioteca sem o vínculo |
| AC-06 | R11 | Iniciar e concluir uma sessão de estudo vinculada a um livro informando `pages_read > 0` | Página atual do livro soma `pages_read` e aplica transições automáticas (`Quero ler → Lendo` ou `→ Já li`) |
| AC-07 | R12 | Editar `pages_read` de uma sessão concluída vinculada, trocar/remover livro e excluir sessão concluída | Diferença é aplicada no livro; ao reduzir abaixo do total de um livro `Já li`, volta para `Lendo` sem data de conclusão |
| AC-08 | R14 | Acessar `/progresso` (aba *Consistência e evolução*) com e sem páginas lidas no período | Bloco *Evolução da leitura* exibe gráfico semanal de páginas lidas, total de páginas e livros concluídos (ou estado vazio informativo) |
| AC-09 | R13 | Inspecionar `supabase/functions/delete-account/index.ts` | Edge Function remove arquivos do bucket `book-covers` e registros de `books` do usuário |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Fundação: SQL/Storage/RPCs, tipos do banco, `delete-account`, rotas, sidebar e base de `src/features/library/` | `sql/001-library-books.sql`, `src/types/database.ts`, `supabase/functions/delete-account/index.ts`, `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/features/library/types.ts`, `src/features/library/schemas.ts`, `src/features/library/utils.ts`, `src/features/library/api.ts`, `src/features/library/components/BookCover.tsx` | — | blocking | AC-09 | done |
| S1 | Telas e modais da Biblioteca (`LibraryPage`, `BookDetailPage`, `BookFormModal`, `DeleteBookModal`, `UpdatePagePopover`, `BookShelfCard`, hooks) | `src/features/library/hooks/`, `src/features/library/components/BookShelfCard.tsx`, `src/features/library/components/BookFormModal.tsx`, `src/features/library/components/DeleteBookModal.tsx`, `src/features/library/components/UpdatePagePopover.tsx`, `src/features/library/pages/LibraryPage.tsx`, `src/features/library/pages/BookDetailPage.tsx` | S0 | A | AC-01, AC-02, AC-03, AC-04 | done |
| S2 | Seção de livros vinculados em Detalhes do Objetivo e Detalhes do Curso | `src/features/library/components/LinkedBooksSection.tsx`, `src/features/goals/pages/GoalDetailPage.tsx`, `src/features/courses/pages/CourseDetailPage.tsx` | S0 | A | AC-05 | done |
| S3 | Integração Livro ↔ Sessões de estudo (início, finalização, edição e exclusão) | `src/features/sessions/` | S0 | A | AC-06, AC-07 | done |
| S4 | Bloco *Evolução da leitura* em `/progresso` (aba *Consistência e evolução*) | `src/features/progress/` | S0 | A | AC-08 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `sql/001-library-books.sql` | S0 | Reportar necessidade de ajuste em vez de editar |
| `src/types/database.ts` | S0 | Somente leitura para S1–S4 |
| `src/app/router.tsx` | S0 | Somente leitura para S1–S4 |
| `src/components/Sidebar.tsx` | S0 | Somente leitura para S1–S4 |
| `supabase/functions/delete-account/index.ts` | S0 | Somente leitura para S1–S4 |
| `package.json` | — | Nenhuma nova dependência prevista |

## Approval

- [x] Approved by the user on 2026-12-24

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
