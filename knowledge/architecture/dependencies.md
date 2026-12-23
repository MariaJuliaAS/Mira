# Dependencies

## Datastores
| Store | Type | Used for | Connection (env var) |
|---|---|---|---|
| Supabase Postgres | PostgreSQL (via PostgREST / `@supabase/supabase-js`) | Persistência de perfis, objetivos (`goals`), cursos (`courses`), atividades (`activities`), sessões de estudo (`study_sessions`), histórico de metas de estudo (`study_goal_history`), configurações (`user_settings`), views e RPCs | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou fallback `VITE_SUPABASE_ANON_KEY`) |
| Supabase Storage (`course-covers`) | Object Storage | Upload, remoção e geração de URLs assinadas (TTL 3600 s) para capas de cursos (`<userId>/<courseId>/cover.<ext>`) | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
| Browser Storage (`localStorage` / `sessionStorage`) | Client-side key-value | Persistência da sessão do Supabase Auth e preferência "lembrar-me" (`mira:remember` em `src/lib/supabase.ts`) | N/A (API do navegador) |

## Third-party APIs
| Service | Purpose | Base URL / SDK | Auth (env var name only) |
|---|---|---|---|
| Supabase Auth | Cadastro (`signUp`), login (`signInWithPassword`), logout (`signOut`) e gerenciamento de sessão JWT | `@supabase/supabase-js` (`VITE_SUPABASE_URL`) | `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
