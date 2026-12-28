# Configuration

## Environment variables
| Name | Type | Default | Required | Used by |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | string (URL) | — | Sim | `src/lib/supabase.ts` — URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | string | — | Sim (ou `VITE_SUPABASE_ANON_KEY`) | `src/lib/supabase.ts` — chave pública/publishable do cliente Supabase |
| `VITE_SUPABASE_ANON_KEY` | string | — | Fallback de `VITE_SUPABASE_PUBLISHABLE_KEY` | `src/lib/supabase.ts` — chave anônima alternativa do cliente Supabase |
| `SUPABASE_URL` | string (URL) | — | Sim (runtime Edge Function) | `supabase/functions/delete-account/index.ts` — injetada automaticamente pelo runtime Supabase |
| `SUPABASE_ANON_KEY` | string | — | Sim (runtime Edge Function) | `supabase/functions/delete-account/index.ts` — injetada automaticamente pelo runtime Supabase para validar senha atual |
| `SUPABASE_SERVICE_ROLE_KEY` | string (secret) | — | Sim (runtime Edge Function) | `supabase/functions/delete-account/index.ts` — injetada automaticamente pelo runtime Supabase para limpeza admin |

> Se `VITE_SUPABASE_URL` ou ambas as chaves estiverem ausentes no `.env`, `src/lib/supabase.ts` lança erro na inicialização do módulo.

## Config files
- `vite.config.ts` — configura plugins React e Tailwind CSS v4 (`@tailwindcss/vite`), Vite DevTools (apenas em `serve`) e alias `@` → `./src`.
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` — configuração TypeScript (`target: es2023`, `moduleResolution: bundler`, `verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`, alias `@/*` → `./src/*`).
- `eslint.config.js` — ESLint flat config para `**/*.{ts,tsx}` com `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks` e `eslint-plugin-react-refresh` (ignorando `dist/`).
- `components.json` — configuração do shadcn (`style: base-nova`, `iconLibrary: lucide`, `css: src/index.css`, aliases `@/components`, `@/lib/utils`, `@/components/ui`).
- `src/index.css` — tokens de design Tailwind v4 (`@theme inline`), paleta clara da marca (`butter-*`, `cream`, `sand-*`, `line`, `ink-*`), paleta escura quente (`.dark`) com ponte semântica de superfícies e imports de fontes variáveis (`Inter`, `Bricolage Grotesque`).
- `index.html` — documento raiz da SPA com script inline anti-FOUC para aplicar a classe `.dark` antes da primeira pintura conforme `localStorage.getItem('mira:theme')`.
