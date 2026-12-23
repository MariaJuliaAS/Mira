# Mira — Overview

## What it does
Mira (`mira_v2`) é uma plataforma web para organização, planejamento e acompanhamento de estudos — cobrindo concursos públicos, residências, certificações, vagas de emprego e cursos. Permite cadastrar objetivos de estudo, vincular e acompanhar cursos (com progresso de aulas e capas), planejar atividades semanais/em lista, cronometrar sessões de estudo e acompanhar consistência, evolução de horas e relatórios de desempenho.

## Context (C4 L1)
- **Estudante (usuário final)**: acessa a aplicação web pelo navegador para autenticar-se, concluir o onboarding, planejar e registrar seus estudos e acompanhar seu progresso.
- **Supabase (BaaS externo)**: provê autenticação (`Supabase Auth`), banco de dados relacional (`PostgreSQL` via PostgREST e RPCs) e armazenamento de arquivos (`Supabase Storage` para capas de cursos).

## Containers (C4 L2)
- **Web App (SPA React + Vite)**: aplicação single-page em React 19, TypeScript, React Router 7, Tailwind CSS v4 e Chart.js (`chart.js` / `react-chartjs-2`) (`src/main.tsx` → `src/app/App.tsx`), executada inteiramente no navegador do usuário e comunicando-se diretamente com o Supabase via `@supabase/supabase-js`.
- **Supabase Auth**: gerencia cadastro, login, sessão JWT e refresh automático, com persistência configurável entre `localStorage` e `sessionStorage` (`src/lib/supabase.ts`).
- **Supabase Postgres**: armazena perfis, objetivos, cursos, atividades de planejamento (`activities`), sessões de estudo (`study_sessions`), histórico de metas de estudo (`study_goal_history`) e configurações do usuário, expondo tabelas, views e funções RPC.
- **Supabase Storage (`course-covers`)**: armazena imagens de capa dos cursos, servidas ao navegador por meio de URLs assinadas temporárias (TTL de 3600 s).
