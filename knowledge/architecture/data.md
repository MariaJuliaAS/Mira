# Data

Os tipos TypeScript do banco são gerados em `src/types/database.ts` (não editar manualmente).

## Models / Entities

### Profile
- Store: tabela `public.profiles`
- Key fields: `id: string` (PK), `full_name: string`, `avatar_path: string | null`, `timezone: string`, `onboarding_completed_at: string | null`, `created_at: string`, `updated_at: string`
- Relationships: referenciada por `goals.user_id`, `courses.user_id`, `activities.user_id`, `study_sessions.user_id`, `study_goal_history.user_id` e `user_settings.user_id` (1:1).
- Editável pelo usuário em `/perfil` (`full_name` e `avatar_path` via `src/features/profile/api.ts`; `timezone` é definido automaticamente no cadastro; políticas RLS `profiles_select_own` e `profiles_update_own` confirmadas no Supabase).

### Goal (Objetivo)
- Store: tabela `public.goals`
- Key fields: `id: string` (PK), `user_id: string` (FK), `title: string`, `category: string | null`, `description: string | null`, `target_date: string | null`, `status: string` (`active | paused | completed | archived`), `completed_at: string | null`, `archived_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`; referenciada por `courses.goal_id`, `activities.goal_id` e `study_sessions.goal_id`.

### Course (Curso)
- Store: tabela `public.courses`
- Key fields: `id: string` (PK), `user_id: string` (FK), `goal_id: string | null` (FK), `title: string`, `platform: string | null`, `description: string | null`, `access_url: string | null`, `start_date: string | null`, `expected_end_date: string | null`, `total_hours: number | null`, `total_lessons: number | null`, `completed_lessons: number`, `cover_path: string | null`, `cover_color: string`, `cover_icon: string`, `status: string` (`not_started | in_progress | completed`), `position: number`, `started_at: string | null`, `completed_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `goal_id` → `goals.id`; `user_id` → `profiles.id`; referenciada por `activities.course_id`, `study_sessions.course_id` e `books.course_id`.

### Book (Livro)
- Store: tabela `public.books`
- Key fields: `id: string` (PK), `user_id: string` (FK), `goal_id: string | null` (FK), `course_id: string | null` (FK), `title: string`, `author: string | null`, `status: string` (`want_to_read | reading | finished`), `total_pages: number | null`, `current_page: number`, `cover_path: string | null`, `cover_color: string`, `description: string | null`, `rating: number | null` (`1..5`), `notes: string | null`, `started_at: string | null`, `finished_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`; `goal_id` → `goals.id`; `course_id` → `courses.id`; referenciada por `study_sessions.book_id`. Políticas RLS `books_select_own`, `books_insert_own`, `books_update_own` e `books_delete_own` + `GRANT`s para `authenticated` e `service_role`.

### Activity (Atividade)
- Store: tabela `public.activities`
- Key fields: `id: string` (PK), `user_id: string` (FK), `goal_id: string | null` (FK), `course_id: string | null` (FK), `title: string`, `activity_type: string` (`lesson | reading | questions | review | mock_exam | project | other`), `priority: string` (`low | medium | high`), `scheduled_date: string`, `start_time: string | null`, `estimated_minutes: number | null`, `description: string | null`, `status: string` (`planned | in_progress | completed | cancelled`), `rescheduled_count: number`, `last_rescheduled_at: string | null`, `completed_at: string | null`, `cancelled_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`; `goal_id` → `goals.id`; `course_id` → `courses.id`; referenciada por `study_sessions.activity_id`.

### StudySession (Sessão de estudo)
- Store: tabela `public.study_sessions`
- Key fields: `id: string` (PK), `user_id: string` (FK), `goal_id: string | null` (FK), `course_id: string | null` (FK), `activity_id: string | null` (FK), `book_id: string | null` (FK), `content_topic: string | null`, `status: string` (`in_progress | paused | completed`), `source: string` (`timer | manual`), `session_date: string`, `started_at: string`, `ended_at: string | null`, `paused_at: string | null`, `paused_seconds: number`, `pause_count: number`, `tracked_seconds: number`, `duration_minutes: number | null` (`1..1440` quando concluída), `pages_read: number | null`, `video_minutes: number | null`, `questions_total: number | null`, `questions_correct: number | null`, `is_review: boolean`, `notes: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`; `goal_id` → `goals.id`; `course_id` → `courses.id`; `activity_id` → `activities.id`; `book_id` → `books.id`. Índice parcial único garante no máximo 1 sessão ativa (`in_progress` ou `paused`) por usuário.

### StudyGoalHistory
- Store: tabela `public.study_goal_history` (e view `public.current_study_goals`)
- Key fields: `id: string` (PK), `user_id: string` (FK), `daily_hours_goal: number`, `weekly_days_goal: number`, `weekly_hours_goal: number`, `valid_from: string`, `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`.

### UserSettings
- Store: tabela `public.user_settings`
- Key fields: `user_id: string` (PK/FK), `display_prefs: Json` (armazena `{ theme: 'light' | 'dark' }` via `src/features/theme/api.ts`), `notification_prefs: Json`, `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id` (1:1). Políticas RLS `user_settings_select_own`, `user_settings_insert_own` e `user_settings_update_own` confirmadas no Supabase.

## Database RPCs (`public` schema)
- `complete_onboarding(p_daily_hours?, p_weekly_days?, p_weekly_hours?, p_goal_title?, p_goal_category?, p_goal_description?, p_goal_target_date?) → Json`: finaliza o onboarding, grava metas de estudo e opcionalmente cria o primeiro objetivo (`src/features/onboarding/api.ts`).
- `soft_delete_goal(p_goal_id, p_delete_open_activities?) → boolean`: realiza exclusão lógica de um objetivo, desvincula livros (`books.goal_id = null`) e, opcionalmente, exclui atividades abertas vinculadas (`src/features/goals/api.ts`).
- `soft_delete_course(p_course_id, p_delete_open_activities?) → boolean`: realiza exclusão lógica de um curso, desvincula livros (`books.course_id = null`) e, opcionalmente, exclui atividades abertas vinculadas (`src/features/courses/api.ts`).
- `soft_delete_book(p_book_id) → boolean`: realiza exclusão lógica de um livro sem alterar sessões concluídas no histórico (`src/features/library/api.ts`).
- `apply_book_page_delta(p_user_id, p_book_id, p_delta, p_reference_date?) → void`: helper atômico que aplica delta de páginas em `public.books` e executa transições de estante/datas.
- `soft_delete_activity(p_activity_id) → boolean`: realiza exclusão lógica de uma atividade (`src/features/planning/api.ts`).
- `reschedule_activity(p_activity_id, p_new_date, p_new_start_time?, p_clear_start_time?) → activities`: reagenda data/horário de uma atividade e incrementa `rescheduled_count` (`src/features/planning/api.ts`).
- `start_study_session(p_goal_id?, p_course_id?, p_activity_id?, p_content_topic?, p_session_date?, p_book_id?) → study_sessions`: inicia sessão `in_progress` (garantindo unicidade de sessão ativa) e promove atividade `planned` para `in_progress` (`src/features/sessions/api.ts`).
- `pause_study_session(p_session_id) → study_sessions`: pausa sessão em andamento registrando `paused_at` e incrementando `pause_count` (`src/features/sessions/api.ts`).
- `resume_study_session(p_session_id) → study_sessions`: retoma sessão pausada acumulando `paused_seconds` (`src/features/sessions/api.ts`).
- `complete_study_session(p_session_id, p_duration_minutes, p_content_topic?, p_pages_read?, p_video_minutes?, p_questions_total?, p_questions_correct?, p_is_review?, p_notes?, p_complete_activity?, p_book_id?) → study_sessions`: conclui sessão gravando tempo rastreado, tempo efetivo, métricas, opcionalmente marca a atividade vinculada como `completed` e soma `pages_read` no livro vinculado (`src/features/sessions/api.ts`).
- `update_study_session(p_session_id, p_duration_minutes, p_goal_id?, p_course_id?, p_activity_id?, p_book_id?, p_content_topic?, p_pages_read?, p_video_minutes?, p_questions_total?, p_questions_correct?, p_is_review?, p_notes?) → study_sessions`: atualiza sessão concluída e sincroniza atomicamente a diferença de `pages_read` / troca de livro em `public.books` (`src/features/sessions/api.ts`).
- `discard_study_session(p_session_id) → boolean`: descarta fisicamente uma sessão ainda não concluída (`in_progress` ou `paused`) (`src/features/sessions/api.ts`).
- `soft_delete_study_session(p_session_id) → boolean`: realiza exclusão lógica de uma sessão concluída sem alterar o status da atividade vinculada, descontando `pages_read` do livro vinculado quando houver (`src/features/sessions/api.ts`).
- `reorder_courses(p_course_ids: string[]) → void`: atualiza a ordem (`position`) dos cursos (`src/features/courses/api.ts`).
- `set_study_goals(p_daily_hours, p_weekly_days, p_weekly_hours) → study_goal_history`: registra nova versão das metas de estudo (`src/features/profile/api.ts` via `updateStudyGoals`; declarada em `src/types/database.ts`).

## Account Deletion (Edge Function)
- `supabase/functions/delete-account/index.ts`: após validar JWT e senha atual, remove objetos dos buckets `avatars`, `course-covers` e `book-covers` sob `<userId>/`, exclui registros de `study_sessions`, `activities`, `books`, `courses`, `goals`, `study_goal_history`, `user_settings` e `profiles`, e remove o usuário via `auth.admin.deleteUser`.

## Migrations
Não há pasta `supabase/migrations/` versionada neste repositório. As alterações de schema e migrations do Postgres são gerenciadas diretamente pelo site/dashboard da Supabase (confirmado pelo usuário).
