# Glossary

<!-- AUTO entries are seeded by static analysis. Human entries are preserved verbatim. -->

| Term | Definition | Source |
|---|---|---|
| Mira | Plataforma web de organização, planejamento e acompanhamento de estudos (`mira_v2`). | auto |
| Goal (Objetivo) | Meta principal de estudo cadastrada pelo usuário (ex.: concurso, residência, certificação, vaga), armazenada em `public.goals` com status `active`, `paused`, `completed` ou `archived`. | auto |
| Course (Curso) | Curso cadastrado em `public.courses`, opcionalmente vinculado a um `Goal` (`goal_id`), com controle de plataforma, aulas concluídas, carga horária, posição e capa. | auto |
| Onboarding | Fluxo inicial em 3 etapas (`/onboarding`) que define metas de estudo diárias/semanais e o primeiro objetivo opcional, finalizado pela RPC `complete_onboarding`. | auto |
| Study Goals | Metas de carga horária diária (`daily_hours_goal`), dias por semana (`weekly_days_goal`) e horas semanais (`weekly_hours_goal`) versionadas em `study_goal_history` e expostas na view `current_study_goals`. | auto |
| Soft Delete | Exclusão lógica via coluna `deleted_at` e RPCs `soft_delete_goal` / `soft_delete_course`; consultas ativas filtram `.is('deleted_at', null)`. | auto |
| Signed Cover URL | URL temporária assinada (TTL 3600 s) gerada pelo bucket `course-covers` do Supabase Storage para exibir capas de cursos (`src/features/courses/api.ts`). | auto |
| Remember-me (`mira:remember`) | Chave em `localStorage` que define se a sessão do Supabase Auth é persistida em `localStorage` (`true`) ou `sessionStorage` (`false`) (`src/lib/supabase.ts`). | auto |
| RPC | Remote Procedure Call — função SQL no schema `public` do Supabase Postgres invocada via `supabase.rpc(...)`. | auto |
| Activity (Atividade) | Tarefa de estudo planejada em `public.activities` (`src/features/planning/`), com tipo (`lesson`, `reading`, `questions`, `review`, `mock_exam`, `project`, `other`), prioridade, data agendada, status (`planned`, `in_progress`, `completed`, `cancelled`), histórico de reagendamento e vínculo opcional a `Goal` e `Course`. | auto |
| Planning (Planejamento) | Módulo `/planejamento` (`PlanningPage`) com visualização semanal em calendário e em lista para criar, editar, reagendar, concluir, cancelar e excluir atividades de estudo. | auto |
| Study Session (Sessão de estudo) | Registro cronometrado de estudo em `public.study_sessions` (`src/features/sessions/`), com estados `in_progress`, `paused` e `completed`, controle de pausas, correção manual de tempo (`1..1440` min), métricas (páginas, vídeo, questões, revisão, observações) e vínculo opcional a `Goal`, `Course` e `Activity`. | auto |

| Progress (Progresso) | Módulo `/progresso` (`ProgressPage` em `src/features/progress/`) com abas Consistência e evolução e Desempenho e relatórios, consolidando sessões concluídas, metas históricas (`study_goal_history`) e objetivos em semanas Domingo–Sábado com gráficos Chart.js. | auto |

| Profile & Settings (Perfil e configurações) | Tela única (`/perfil`, `ProfileSettingsPage`) para visualizar resumo de estudos, editar nome/foto/fuso horário, versionar metas de estudo e excluir permanentemente a conta. | auto |
| Signed Avatar URL | URL temporária assinada (TTL 3600 s) com cache em memória gerada pelo bucket privado `avatars` para exibir a foto de perfil (`src/features/profile/avatar.ts`). | auto |
| Edge Function (`delete-account`) | Função serverless Deno em `supabase/functions/delete-account/index.ts` responsável pela validação de senha e exclusão permanente da conta. | auto |

| Date & Duration Formatters | Formatadores `pt-BR` cacheados via `Intl.DateTimeFormat` (`timeZone: 'UTC'`) e `formatDurationMinutes` centralizados em `src/lib/date.ts` e compartilhados entre as features. | auto |

| Book (Livro) | Livro cadastrado em `public.books` (`src/features/library/`), organizado em estantes (`want_to_read`, `reading`, `finished`), com progresso por páginas, avaliação (1–5 estrelas), anotações, capa e vínculo opcional a `Goal`, `Course` e `StudySession`. | auto |
| Library (Minha biblioteca) | Módulo `/biblioteca` e `/biblioteca/:bookId` (`LibraryPage`, `BookDetailPage`) para organizar leituras em estantes visuais, acompanhar páginas lidas e integrar com sessões de estudo e evolução da leitura em `/progresso`. | auto |
| Book Covers Bucket (`book-covers`) | Bucket privado do Supabase Storage (2 MB; JPG/PNG/WebP; 4 políticas RLS em `<userId>/*`) para armazenar capas de livros com URLs assinadas (TTL 3600 s). | auto |

| Dashboard | Painel inicial autenticado (`/dashboard`, `src/features/dashboard/`) que consolida ações rápidas, planejamento do dia, Cantinho da Vergonha, até 3 cursos ativos, até 3 livros em leitura, resumo semanal e grade de consistência de 5 semanas (Domingo–Sábado) sincronizada com `/progresso`. | auto |
| Cantinho da Vergonha | Seção do Dashboard que lista atividades abertas (`planned`/`in_progress`) vencidas de dias anteriores ou de hoje com horário já passado, com ações rápidas para concluir, reagendar ou cancelar (ocultada automaticamente quando há 0 pendências). | auto |
| Session Ambient Audio (Áudio ambiente) | Controle de som ambiente da sessão de estudo (Sem som, Lo-fi com 4 faixas CC0 em `public/audio/lofi/` e Ruído marrom via Web Audio API), mantido em `SessionAmbientAudioProvider` (`src/features/sessions/audio/`) com mini-controle flutuante (`FloatingAudioControls`) fora de `/sessoes/nova`. | auto |
| Email Verification (Verificação de e-mail) | Fluxo obrigatório de confirmação de e-mail na criação de conta via Supabase Auth + Custom SMTP (Brevo), composto por `VerifyEmailPage` (`/verificar-email`), `AuthCallbackPage` (`/auth/callback`), `resendVerificationEmail` e cooldown de 60 s. | auto |
| Pending Verification Email (`mira:pending-verification-email`) | Chave em `sessionStorage` (`src/features/auth/api.ts`) que mantém temporariamente o e-mail pendente de confirmação entre cadastro, atualização da página e reenvio. | auto |
