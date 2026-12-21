# Data

Os tipos TypeScript do banco são gerados em `src/types/database.ts` (não editar manualmente).

## Models / Entities

### Profile
- Store: tabela `public.profiles`
- Key fields: `id: string` (PK), `full_name: string`, `avatar_path: string | null`, `timezone: string`, `onboarding_completed_at: string | null`, `created_at: string`, `updated_at: string`
- Relationships: referenciada por `goals.user_id`, `courses.user_id`, `study_goal_history.user_id` e `user_settings.user_id` (1:1).

### Goal (Objetivo)
- Store: tabela `public.goals`
- Key fields: `id: string` (PK), `user_id: string` (FK), `title: string`, `category: string | null`, `description: string | null`, `target_date: string | null`, `status: string` (`active | paused | completed | archived`), `completed_at: string | null`, `archived_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`; referenciada por `courses.goal_id`.

### Course (Curso)
- Store: tabela `public.courses`
- Key fields: `id: string` (PK), `user_id: string` (FK), `goal_id: string | null` (FK), `title: string`, `platform: string | null`, `description: string | null`, `access_url: string | null`, `start_date: string | null`, `expected_end_date: string | null`, `total_hours: number | null`, `total_lessons: number | null`, `completed_lessons: number`, `cover_path: string | null`, `cover_color: string`, `cover_icon: string`, `status: string` (`not_started | in_progress | completed`), `position: number`, `started_at: string | null`, `completed_at: string | null`, `deleted_at: string | null` (soft delete), `created_at: string`, `updated_at: string`
- Relationships: `goal_id` → `goals.id`; `user_id` → `profiles.id`.

### StudyGoalHistory
- Store: tabela `public.study_goal_history` (e view `public.current_study_goals`)
- Key fields: `id: string` (PK), `user_id: string` (FK), `daily_hours_goal: number`, `weekly_days_goal: number`, `weekly_hours_goal: number`, `valid_from: string`, `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id`.

### UserSettings
- Store: tabela `public.user_settings`
- Key fields: `user_id: string` (PK/FK), `display_prefs: Json`, `notification_prefs: Json`, `created_at: string`, `updated_at: string`
- Relationships: `user_id` → `profiles.id` (1:1).

## Database RPCs (`public` schema)
- `complete_onboarding(p_daily_hours?, p_weekly_days?, p_weekly_hours?, p_goal_title?, p_goal_category?, p_goal_description?, p_goal_target_date?) → Json`: finaliza o onboarding, grava metas de estudo e opcionalmente cria o primeiro objetivo (`src/features/onboarding/api.ts`).
- `soft_delete_goal(p_goal_id) → boolean`: realiza exclusão lógica de um objetivo (`src/features/goals/api.ts`).
- `soft_delete_course(p_course_id) → boolean`: realiza exclusão lógica de um curso (`src/features/courses/api.ts`).
- `reorder_courses(p_course_ids: string[]) → void`: atualiza a ordem (`position`) dos cursos (`src/features/courses/api.ts`).
- `set_study_goals(p_daily_hours, p_weekly_days, p_weekly_hours) → study_goal_history`: registra novas metas de estudo (declarada em `src/types/database.ts`).

## Migrations
Não há pasta `supabase/migrations/` versionada neste repositório. As alterações de schema e migrations do Postgres são gerenciadas diretamente pelo site/dashboard da Supabase (confirmado pelo usuário).
