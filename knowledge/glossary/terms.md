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
