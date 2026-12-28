# Dependencies

## Datastores
| Store | Type | Used for | Connection (env var) |
|---|---|---|---|
| Supabase Postgres | PostgreSQL (via PostgREST / `@supabase/supabase-js`) | Persistência de perfis, objetivos (`goals`), cursos (`courses`), livros (`books`), atividades (`activities`), sessões de estudo (`study_sessions`), histórico de metas de estudo (`study_goal_history`), configurações (`user_settings`), views e RPCs | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou fallback `VITE_SUPABASE_ANON_KEY`) |
| Supabase Storage (`course-covers`) | Object Storage | Upload, remoção e geração de URLs assinadas (TTL 3600 s) para capas de cursos (`<userId>/<courseId>/cover.<ext>`) | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
| Supabase Storage (`book-covers`) | Object Storage | Bucket privado (2 MB; JPG/PNG/WebP; 4 políticas RLS em `<userId>/*`) para upload, remoção e URLs assinadas (TTL 3600 s) de capas de livros (`<userId>/<bookId>/cover-<timestamp>.<ext>` em `src/features/library/api.ts`) | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
| Supabase Storage (`avatars`) | Object Storage | Bucket privado (2 MB; JPG/PNG/WebP; 4 políticas RLS em `<userId>/*`) para upload, remoção e URLs assinadas (TTL 3600 s) com path versionado `<userId>/avatar-<timestamp>.<ext>` (`src/features/profile/avatar.ts`, `src/features/profile/api.ts`) | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
| Browser Storage (`localStorage` / `sessionStorage`) | Client-side key-value | Persistência da sessão do Supabase Auth, preferência "lembrar-me" (`mira:remember` em `src/lib/supabase.ts`), preferência de tema (`mira:theme` em `localStorage`, `src/features/theme/storage.ts`) e e-mail pendente de verificação (`mira:pending-verification-email` em `sessionStorage`, `src/features/auth/api.ts`) | N/A (API do navegador) |

## Third-party APIs
| Service | Purpose | Base URL / SDK | Auth (env var name only) |
|---|---|---|---|
| Supabase Auth | Cadastro (`signUp` com `emailRedirectTo: /auth/callback`), verificação de e-mail (`resend`, `verifyOtp`), login (`signInWithPassword`), logout (`signOut`) e gerenciamento de sessão JWT | `@supabase/supabase-js` (`VITE_SUPABASE_URL`) | `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`) |
| Brevo (Custom SMTP no Supabase Auth) | Envio de e-mails transacionais de verificação de conta (plano gratuito, até 300 e-mails/dia) | `smtp-relay.brevo.com:587` (configurado no servidor do Supabase Auth) | Credenciais SMTP armazenadas criptografadas apenas no painel do Supabase (fora do repositório) |
| Supabase Edge Functions (`delete-account`) | Validação server-side de JWT e senha atual, limpeza de Storage/Postgres e `auth.admin.deleteUser` (`supabase/functions/delete-account/index.ts`), invocada via `supabase.functions.invoke('delete-account')` | Deno runtime (`@supabase/supabase-js@2`) | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (injetadas pelo runtime Supabase) |
