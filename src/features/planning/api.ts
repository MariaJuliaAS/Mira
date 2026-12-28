import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type { TablesUpdate } from '@/types/database'
import type {
  Activity,
  ActivityPriority,
  ActivityRow,
  ActivityStatus,
  ActivityType,
  CreateActivityInput,
  LinkedActivitiesCount,
  UpdateActivityInput,
} from './types'

const ACTIVITY_COLUMNS =
  'id, user_id, goal_id, course_id, title, activity_type, priority, scheduled_date, start_time, estimated_minutes, description, status, rescheduled_count, last_rescheduled_at, completed_at, cancelled_at, deleted_at, created_at, updated_at'

const VALID_TYPES: ActivityType[] = [
  'lesson',
  'reading',
  'questions',
  'review',
  'mock_exam',
  'project',
  'other',
]

const VALID_PRIORITIES: ActivityPriority[] = ['low', 'medium', 'high']

const VALID_STATUSES: ActivityStatus[] = [
  'planned',
  'in_progress',
  'completed',
  'cancelled',
]

function normalizeActivity(row: ActivityRow): Activity {
  const activity_type = (
    VALID_TYPES.includes(row.activity_type as ActivityType)
      ? row.activity_type
      : 'other'
  ) as ActivityType

  const priority = (
    VALID_PRIORITIES.includes(row.priority as ActivityPriority)
      ? row.priority
      : 'medium'
  ) as ActivityPriority

  const status = (
    VALID_STATUSES.includes(row.status as ActivityStatus)
      ? row.status
      : 'planned'
  ) as ActivityStatus

  return {
    ...row,
    activity_type,
    priority,
    status,
  }
}

function getActivityErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
    if (msg.includes('objetivo vinculado ao curso')) {
      return 'O objetivo da atividade deve corresponder ao objetivo vinculado ao curso selecionado.'
    }
  }
  return fallback
}

export async function listActivitiesByRange(
  startDate: string,
  endDate: string,
): Promise<Activity[]> {
  const { data, error } = await supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .is('deleted_at', null)
    .gte('scheduled_date', startDate)
    .lte('scheduled_date', endDate)
    .order('scheduled_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível carregar seu planejamento.'),
    )
  }

  return (data ?? []).map(normalizeActivity)
}

export async function listActivitiesByGoal(goalId: string): Promise<Activity[]> {
  const { data, error } = await supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .eq('goal_id', goalId)
    .is('deleted_at', null)
    .order('scheduled_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getActivityErrorMessage(
        error,
        'Não foi possível carregar as atividades deste objetivo.',
      ),
    )
  }

  return (data ?? []).map(normalizeActivity)
}

export async function getActivityById(activityId: string): Promise<Activity | null> {
  const { data, error } = await supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .eq('id', activityId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível carregar esta atividade.'),
    )
  }

  return data ? normalizeActivity(data) : null
}

export async function createActivity(input: CreateActivityInput): Promise<Activity> {
  assertRateLimit('planning:create-activity', { maxRequests: 20, windowMs: 60_000 })
  const { data, error } = await supabase
    .from('activities')
    .insert({
      title: input.title.trim(),
      activity_type: input.activity_type,
      priority: input.priority,
      scheduled_date: input.scheduled_date,
      start_time: input.start_time || null,
      estimated_minutes: input.estimated_minutes ?? null,
      goal_id: input.goal_id || null,
      course_id: input.course_id || null,
      description: input.description?.trim() || null,
    })
    .select(ACTIVITY_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível criar a atividade.'),
    )
  }

  return normalizeActivity(data)
}

export async function updateActivity(
  activityId: string,
  input: UpdateActivityInput,
): Promise<Activity> {
  const payload: TablesUpdate<'activities'> = {
    title: input.title.trim(),
    activity_type: input.activity_type,
    priority: input.priority,
    scheduled_date: input.scheduled_date,
    start_time: input.start_time || null,
    estimated_minutes: input.estimated_minutes ?? null,
    goal_id: input.goal_id || null,
    course_id: input.course_id || null,
    description: input.description?.trim() || null,
  }

  if (input.status) {
    payload.status = input.status
  }

  const { data, error } = await supabase
    .from('activities')
    .update(payload)
    .eq('id', activityId)
    .select(ACTIVITY_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível salvar as alterações da atividade.'),
    )
  }

  return normalizeActivity(data)
}

export async function updateActivityStatus(
  activityId: string,
  status: ActivityStatus,
): Promise<Activity> {
  const { data, error } = await supabase
    .from('activities')
    .update({ status })
    .eq('id', activityId)
    .select(ACTIVITY_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível atualizar o status da atividade.'),
    )
  }

  return normalizeActivity(data)
}

export async function rescheduleActivity(
  activityId: string,
  newDate: string,
  newStartTime?: string | null,
  clearStartTime = false,
): Promise<Activity> {
  const { data, error } = await supabase.rpc('reschedule_activity', {
    p_activity_id: activityId,
    p_new_date: newDate,
    p_new_start_time: newStartTime || undefined,
    p_clear_start_time: clearStartTime,
  })

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível reagendar a atividade.'),
    )
  }

  return normalizeActivity(data)
}

export async function softDeleteActivity(activityId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('soft_delete_activity', {
    p_activity_id: activityId,
  })

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível excluir a atividade.'),
    )
  }

  return Boolean(data)
}

export async function countActivitiesByGoal(): Promise<Map<string, number>> {
  const { data, error } = await supabase
    .from('activities')
    .select('goal_id')
    .is('deleted_at', null)
    .not('goal_id', 'is', null)

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível carregar a contagem de atividades.'),
    )
  }

  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    if (!row.goal_id) continue
    counts.set(row.goal_id, (counts.get(row.goal_id) ?? 0) + 1)
  }
  return counts
}

export async function countLinkedActivitiesForGoal(
  goalId: string,
): Promise<LinkedActivitiesCount> {
  const { data, error } = await supabase
    .from('activities')
    .select('status')
    .eq('goal_id', goalId)
    .is('deleted_at', null)

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível verificar atividades vinculadas.'),
    )
  }

  const rows = data ?? []
  const open = rows.filter(
    (r) => r.status === 'planned' || r.status === 'in_progress',
  ).length
  return { total: rows.length, open }
}

export async function countLinkedActivitiesForCourse(
  courseId: string,
): Promise<LinkedActivitiesCount> {
  const { data, error } = await supabase
    .from('activities')
    .select('status')
    .eq('course_id', courseId)
    .is('deleted_at', null)

  if (error) {
    throw new Error(
      getActivityErrorMessage(error, 'Não foi possível verificar atividades vinculadas.'),
    )
  }

  const rows = data ?? []
  const open = rows.filter(
    (r) => r.status === 'planned' || r.status === 'in_progress',
  ).length
  return { total: rows.length, open }
}
