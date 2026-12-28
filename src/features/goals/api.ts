import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type {
  CreateGoalInput,
  Goal,
  GoalRow,
  GoalStatus,
  UpdateGoalInput,
} from './types'

const GOAL_COLUMNS =
  'id, user_id, title, category, description, target_date, status, completed_at, archived_at, deleted_at, created_at, updated_at'

function normalizeGoal(row: GoalRow): Goal {
  const status = (
    ['active', 'paused', 'completed', 'archived'].includes(row.status)
      ? row.status
      : 'active'
  ) as GoalStatus

  return {
    ...row,
    status,
  }
}

function getGoalErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return fallback
}

export async function listGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select(GOAL_COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível carregar seus objetivos.'))
  }

  return (data ?? []).map(normalizeGoal)
}

export async function getGoalById(goalId: string): Promise<Goal | null> {
  const { data, error } = await supabase
    .from('goals')
    .select(GOAL_COLUMNS)
    .eq('id', goalId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível carregar este objetivo.'))
  }

  return data ? normalizeGoal(data) : null
}

export async function createGoal(input: CreateGoalInput): Promise<Goal> {
  assertRateLimit('goals:create', { maxRequests: 15, windowMs: 60_000 })
  const { data, error } = await supabase
    .from('goals')
    .insert({
      title: input.title.trim(),
      category: input.category?.trim() || null,
      description: input.description?.trim() || null,
      target_date: input.target_date || null,
    })
    .select(GOAL_COLUMNS)
    .single()

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível criar o objetivo.'))
  }

  return normalizeGoal(data)
}

export async function updateGoal(goalId: string, input: UpdateGoalInput): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({
      title: input.title.trim(),
      category: input.category?.trim() || null,
      description: input.description?.trim() || null,
      target_date: input.target_date || null,
      status: input.status,
    })
    .eq('id', goalId)
    .select(GOAL_COLUMNS)
    .single()

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível salvar as alterações.'))
  }

  return normalizeGoal(data)
}

export async function updateGoalStatus(
  goalId: string,
  status: GoalStatus,
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({ status })
    .eq('id', goalId)
    .select(GOAL_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getGoalErrorMessage(error, 'Não foi possível atualizar o status do objetivo.'),
    )
  }

  return normalizeGoal(data)
}

export async function archiveGoal(goalId: string): Promise<Goal> {
  return updateGoalStatus(goalId, 'archived')
}

export async function reactivateGoal(goalId: string): Promise<Goal> {
  return updateGoalStatus(goalId, 'active')
}

export async function softDeleteGoal(
  goalId: string,
  deleteOpenActivities = false,
): Promise<boolean> {
  const { data, error } = await supabase.rpc('soft_delete_goal', {
    p_goal_id: goalId,
    p_delete_open_activities: deleteOpenActivities,
  })

  if (error) {
    throw new Error(getGoalErrorMessage(error, 'Não foi possível excluir o objetivo.'))
  }

  return Boolean(data)
}
