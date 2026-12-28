# How to run

## Prerequisites
- Node.js (verificado em `v22.14.0`) e npm (`10.9.2`).
- Arquivo `.env` na raiz do repositório com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_SUPABASE_ANON_KEY`).

## Build
```bash
npm install
npm run lint
npm run build
```
- `npm run lint` executa `eslint .`.
- `npm run build` executa `tsc -b && vite build` e gera os artefatos estáticos em `dist/`.

## Run locally
```bash
npm run dev
```
Inicia o servidor de desenvolvimento Vite (`vite`). Para pré-visualizar o build de produção localmente:
```bash
npm run preview
```

## Test
Nenhum test runner ou suíte de testes automatizados está configurado em `package.json` atualmente.

## Deploy
A aplicação web (SPA) ainda não possui deploy ou pipeline de CI/CD configurado (confirmado pelo usuário).

Para publicar a Edge Function `delete-account` no projeto Supabase vinculado:
```bash
npx supabase functions deploy delete-account --remote=<project_ref>
```
