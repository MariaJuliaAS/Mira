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