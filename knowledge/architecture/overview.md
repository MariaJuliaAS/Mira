# Mira — Overview

## What it does
Mira (`mira_v2`) é uma plataforma web para organização, planejamento e acompanhamento de estudos — cobrindo concursos públicos, residências, certificações, vagas de emprego e cursos. Oferece um **Dashboard** (`/dashboard`) consolidando ações rápidas, planejamento do dia, pendências atrasadas ("Cantinho da Vergonha"), cursos em andamento, livros em leitura, resumo semanal e consistência, além de cadastro de objetivos, cursos (com progresso de aulas e capas), **Minha biblioteca** (estantes, progresso de páginas, avaliação e anotações), planejamento semanal/em lista, cronômetro de sessões de estudo (`/sessoes/nova`) com áudio ambiente (**Lo-fi** via faixas CC0 1.0 Universal em `public/audio/lofi/` e **Ruído marrom** via Web Audio API, com mini-controle flutuante `FloatingAudioControls` fora do modo foco), relatórios de desempenho e gerenciamento de perfil, metas versionadas e exclusão permanente da conta.

## Context (C4 L1)
- **Estudante (usuário final)**: acessa a aplicação web pelo navegador para autenticar-se, concluir o onboarding, planejar e registrar seus estudos e acompanhar seu progresso.
- **Supabase (BaaS externo)**: provê autenticação (`Supabase Auth`), banco de dados relacional (`PostgreSQL` via PostgREST e RPCs), armazenamento de arquivos (`Supabase Storage` para capas de cursos, livros e avatares de perfil) e funções serverless (`Supabase Edge Functions`).

## Containers (C4 L2)
- **Web App (SPA React + Vite)**: aplicação single-page em React 19, TypeScript, React Router 7, Tailwind CSS v4 e Chart.js (`chart.js` / `react-chartjs-2`) (`src/main.tsx` → `src/app/App.tsx`), executada inteiramente no navegador do usuário e comunicando-se diretamente com o Supabase via `@supabase/supabase-js`. Mantém o estado global do áudio ambiente da sessão em `SessionAmbientAudioProvider` (`src/app/Providers.tsx`) e exibe `FloatingAudioControls` em `AppLayout` (`src/app/layouts/AppLayout.tsx`) fora de `/sessoes/nova`.
- **Supabase Auth**: gerencia cadastro, login, sessão JWT e refresh automático, com persistência configurável entre `localStorage` e `sessionStorage` (`src/lib/supabase.ts`).
- **Supabase Postgres**: armazena perfis, objetivos, cursos, livros (`books`), atividades de planejamento (`activities`), sessões de estudo (`study_sessions`), histórico de metas de estudo (`study_goal_history`) e configurações do usuário, expondo tabelas, views e funções RPC.
- **Supabase Storage (`course-covers`, `book-covers`, `avatars`)**: armazena imagens de capa dos cursos e livros e fotos de perfil dos usuários em buckets privados, servidos ao navegador por meio de URLs assinadas temporárias (TTL de 3600 s).
- **Supabase Edge Functions (`delete-account`)**: função Deno (`supabase/functions/delete-account/index.ts`) que valida JWT e senha atual no servidor, remove arquivos dos buckets do usuário, apaga registros em Postgres e exclui a conta no `Supabase Auth`.
