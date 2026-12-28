# Examples

## Finalizar onboarding (`complete_onboarding` RPC)
Chamado por `completeOnboarding()` em `src/features/onboarding/api.ts`:
```ts
await supabase.rpc('complete_onboarding', {
  p_weekly_hours: 10,
  p_weekly_days: 5,
  p_daily_hours: 2,
  p_goal_title: 'Concurso TRT',
  p_goal_category: 'Concurso público',
  p_goal_description: 'Foco em direito administrativo e português',
  p_goal_target_date: '2026-10-15',
})
```
Resultado esperado: grava as metas em `study_goal_history`, cria o objetivo inicial em `goals` (quando `p_goal_title` é informado) e preenche `profiles.onboarding_completed_at`.

## Criar objetivo (`goals` insert)
Chamado por `createGoal()` em `src/features/goals/api.ts`:
```ts
await createGoal({
  title: 'Residência Médica 2027',
  category: 'Residência',
  description: 'Revisão de clínica médica e cirurgia',
  target_date: '2027-01-10',
})
```
Resultado esperado: insere registro em `public.goals` com `status` padrão e retorna o objeto `Goal` normalizado.

## Excluir objetivo ou curso (soft delete via RPC)
Chamado por `softDeleteGoal()` (`src/features/goals/api.ts`) e `softDeleteCourse()` (`src/features/courses/api.ts`):
```ts
await supabase.rpc('soft_delete_goal', { p_goal_id: '<uuid>' })
await supabase.rpc('soft_delete_course', { p_course_id: '<uuid>' })
```
Resultado esperado: retorna `true` e preenche `deleted_at`; consultas de listagem filtram `.is('deleted_at', null)`.


## Carregar snapshot de progresso (`fetchProgressSnapshot`)
Chamado por `useProgressData()` em `src/features/progress/api.ts`:
```ts
const snapshot = await fetchProgressSnapshot()
// Executa em paralelo:
// 1. study_sessions paginada (.eq('status', 'completed').is('deleted_at', null).range(from, from + 999))
// 2. study_goal_history ordenada por valid_from ascendente
// 3. goals (.is('deleted_at', null))
```
Resultado esperado: retorna `{ sessions, goalHistory, goals }` normalizados para cálculo em memória de consistência, sequência e relatórios em `/progresso`.


## Atualizar metas de estudo (`set_study_goals` RPC)
Chamado por `updateStudyGoals()` em `src/features/profile/api.ts`:
```ts
await supabase.rpc('set_study_goals', {
  p_daily_hours: 2,
  p_weekly_days: 5,
  p_weekly_hours: 10,
})
```
Resultado esperado: insere uma nova linha versionada em `study_goal_history` válida a partir da data atual, preservando métricas de semanas anteriores.

## Excluir conta permanentemente (`delete-account` Edge Function)
Chamado por `deleteAccount()` em `src/features/profile/api.ts`:
```ts
await supabase.functions.invoke('delete-account', {
  body: { password: '<senha_atual>' },
})
```
Resultado esperado: valida a senha atual no servidor, remove arquivos em `avatars` e `course-covers`, apaga dados do usuário no Postgres, exclui o usuário no Supabase Auth e retorna `{ deleted: true }` (ou HTTP `401` com `code: 'invalid_password'` se a senha estiver incorreta).


## Gerenciar livros da biblioteca (`createBook` / `soft_delete_book`)
Chamado por `BookFormModal` e `DeleteBookModal` em `src/features/library/api.ts`:
```ts
await createBook({
  title: 'Código Limpo',
  author: 'Robert C. Martin',
  status: 'want_to_read',
  total_pages: 425,
  cover_color: '#EFE6D2',
})

await softDeleteBook('<book_uuid>', '<cover_path>')
```
Resultado esperado: `createBook` insere o livro em `public.books` (e opcionalmente envia a capa para `book-covers`); `softDeleteBook` chama a RPC `soft_delete_book` preservando sessões concluídas no histórico.


## Cadastro com verificação de e-mail e reenvio (`signUp` / `resendVerificationEmail`)
Chamado por `RegisterForm`, `VerifyEmailPage` e `LoginForm` em `src/features/auth/api.ts`:
```ts
const result = await signUp({
  fullName: 'Maria Júlia Andrade',
  email: 'maria.julia@email.com',
  password: '<senha>',
})
// Quando Confirm email está ativo no Supabase:
// result === { needsEmailConfirmation: true, email: 'maria.julia@email.com' }
// Redireciona para /verificar-email e envia link para <origin>/auth/callback

await resendVerificationEmail('maria.julia@email.com')
```
Resultado esperado: `signUp` envia o e-mail de confirmação via Supabase Auth (Custom SMTP Brevo) e salva `mira:pending-verification-email` em `sessionStorage`; `resendVerificationEmail` reenvia o link respeitando o cooldown de 60 s.
