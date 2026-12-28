import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type { Activity, ActivityPriority, ActivityRow, ActivityStatus, ActivityType } from '@/features/planning/types'
import type {
  CompleteStudySessionInput,
  CurrentStudyGoals,
  SessionActivityRef,
  SessionBookRef,
  SessionCourseRef,
  SessionEntityLookup,
  SessionGoalRef,
  StartStudySessionInput,
  StudySession,
  StudySessionRow,
  StudySessionSource,
  StudySessionStatus,
  UpdateStudySessionInput,
} from './types'

const STUDY_SESSION_COLUMNS =
  'id, user_id, goal_id, course_id, activity_id, book_id, content_topic, status, source, session_date, started_at, ended_at, paused_at, paused_seconds, pause_count, tracked_seconds, duration_minutes, pages_read, video_minutes, questions_total, questions_correct, is_review, notes, deleted_at, created_at, updated_at'

const ACTIVITY_COLUMNS =
  'id, user_id, goal_id, course_id, title, activity_type, priority, scheduled_date, start_time, estimated_minutes, description, status, rescheduled_count, last_rescheduled_at, completed_at, cancelled_at, deleted_at, created_at, updated_at'

const VALID_STATUSES: StudySessionStatus[] = ['in_progress', 'paused', 'completed']
const VALID_SOURCES: StudySessionSource[] = ['timer', 'manual']
const VALID_ACTIVITY_TYPES: ActivityType[] = [
  'lesson',
  'reading',
  'questions',
  'review',
  'mock_exam',
  'project',
  'other',
]

function normalizeSession(row: StudySessionRow): StudySession {
  const status = (
    VALID_STATUSES.includes(row.status as StudySessionStatus)
      ? row.status
      : 'completed'
  ) as StudySessionStatus
  const source = (
    VALID_SOURCES.includes(row.source as StudySessionSource)
      ? row.source
      : 'timer'
  ) as StudySessionSource

  return {
    ...row,
    status,
    source,
  }
}

function normalizeActivity(row: ActivityRow): Activity {
  const activity_type = (
    VALID_ACTIVITY_TYPES.includes(row.activity_type as ActivityType)
      ? row.activity_type
      : 'other'
  ) as ActivityType
  const priority = (
    ['low', 'medium', 'high'].includes(row.priority) ? row.priority : 'medium'
  ) as ActivityPriority
  const status = (
    ['planned', 'in_progress', 'completed', 'cancelled'].includes(row.status)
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

function getSessionErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
    if (
      msg.includes('Já existe uma sessão de estudo ativa') ||
      msg.includes('study_sessions_one_active_per_user_idx')
    ) {
      return 'Você já tem uma sessão em andamento. Retome ou finalize a sessão ativa antes de iniciar outra.'
    }
    if (msg.includes('entre 1 minuto e 24 horas')) {
      return 'O tempo estudado deve ficar entre 1 minuto e 24 horas.'
    }
    if (msg.includes('tempo de vídeo')) {
      return 'O tempo de vídeo assistido não pode ultrapassar o tempo estudado da sessão.'
    }
    if (msg.includes('objetivo vinculado ao curso')) {
      return 'O objetivo da sessão deve corresponder ao objetivo vinculado ao curso selecionado.'
    }
    if (msg.includes('objetivo da atividade') || msg.includes('curso da atividade')) {
      return msg
    }
    if (msg.includes('Apenas objetivos ativos')) {
      return 'Apenas objetivos ativos podem ser vinculados ao iniciar uma sessão.'
    }
  }
  return fallback
}

export async function getActiveStudySession(): Promise<StudySession | null> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .in('status', ['in_progress', 'paused'])
    .is('deleted_at', null)
    .order('started_at', { ascending: false })
    .limit(1)

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível verificar se há sessão em andamento.'),
    )
  }

  const row = data?.[0]
  return row ? normalizeSession(row) : null
}

export async function listCompletedStudySessions(): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .eq('status', 'completed')
    .is('deleted_at', null)
    .order('session_date', { ascending: false })
    .order('started_at', { ascending: false })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar seu histórico de estudos.'),
    )
  }

  return (data ?? []).map(normalizeSession)
}

export async function listCompletedSessionsByDateRange(
  startDate: string,
  endDate: string,
): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .eq('status', 'completed')
    .is('deleted_at', null)
    .gte('session_date', startDate)
    .lte('session_date', endDate)
    .order('session_date', { ascending: false })
    .order('started_at', { ascending: false })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar os indicadores da semana.'),
    )
  }

  return (data ?? []).map(normalizeSession)
}

export async function listCompletedSessionsByGoal(
  goalId: string,
): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .eq('goal_id', goalId)
    .eq('status', 'completed')
    .is('deleted_at', null)
    .order('session_date', { ascending: false })
    .order('started_at', { ascending: false })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar as sessões deste objetivo.'),
    )
  }

  return (data ?? []).map(normalizeSession)
}

export async function listCompletedSessionsByCourse(
  courseId: string,
): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .eq('course_id', courseId)
    .eq('status', 'completed')
    .is('deleted_at', null)
    .order('session_date', { ascending: false })
    .order('started_at', { ascending: false })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar as sessões deste curso.'),
    )
  }

  return (data ?? []).map(normalizeSession)
}

export async function getStudySessionById(sessionId: string): Promise<StudySession | null> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select(STUDY_SESSION_COLUMNS)
    .eq('id', sessionId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar os detalhes desta sessão.'),
    )
  }

  return data ? normalizeSession(data) : null
}

export async function getCurrentStudyGoals(): Promise<CurrentStudyGoals | null> {
  const { data, error } = await supabase
    .from('current_study_goals')
    .select('daily_hours_goal, weekly_days_goal, weekly_hours_goal')
    .maybeSingle()

  if (error) {
    return null
  }

  return data
}

export async function listOpenActivitiesForSession(): Promise<Activity[]> {
  const { data, error } = await supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .is('deleted_at', null)
    .in('status', ['planned', 'in_progress'])
    .order('scheduled_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível carregar suas atividades abertas.'),
    )
  }

  return (data ?? []).map(normalizeActivity)
}

export async function listSessionReferenceEntities(): Promise<SessionEntityLookup> {
  const [goalsRes, coursesRes, activitiesRes, booksRes] = await Promise.all([
    supabase
      .from('goals')
      .select('id, title, status, deleted_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('courses')
      .select('id, title, platform, goal_id, completed_lessons, total_lessons, deleted_at')
      .order('position', { ascending: true }),
    supabase
      .from('activities')
      .select('id, title, activity_type, goal_id, course_id, status, deleted_at')
      .order('scheduled_date', { ascending: false }),
    supabase
      .from('books')
      .select('id, title, author, status, goal_id, course_id, current_page, total_pages, deleted_at')
      .order('updated_at', { ascending: false }),
  ])

  const goalsList: SessionGoalRef[] = goalsRes.data ?? []
  const coursesList: SessionCourseRef[] = coursesRes.data ?? []
  const activitiesList: SessionActivityRef[] = (activitiesRes.data ?? []).map((row) => ({
    ...row,
    activity_type: (VALID_ACTIVITY_TYPES.includes(row.activity_type as ActivityType)
      ? row.activity_type
      : 'other') as ActivityType,
  }))
  const booksList: SessionBookRef[] = booksRes.data ?? []

  return {
    goalsById: new Map(goalsList.map((g) => [g.id, g])),
    coursesById: new Map(coursesList.map((c) => [c.id, c])),
    activitiesById: new Map(activitiesList.map((a) => [a.id, a])),
    booksById: new Map(booksList.map((b) => [b.id, b])),
    goalsList,
    coursesList,
    activitiesList,
    booksList,
  }
}

export async function startStudySession(
  input: StartStudySessionInput,
): Promise<StudySession> {
  assertRateLimit('sessions:start', { maxRequests: 15, windowMs: 60_000 })
  const { data, error } = await supabase.rpc('start_study_session', {
    p_goal_id: input.goal_id || undefined,
    p_course_id: input.course_id || undefined,
    p_activity_id: input.activity_id || undefined,
    p_book_id: input.book_id || undefined,
    p_content_topic: input.content_topic?.trim() || undefined,
    p_session_date: input.session_date || undefined,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível iniciar a sessão de estudo.'),
    )
  }

  return normalizeSession(data)
}

export async function pauseStudySession(sessionId: string): Promise<StudySession> {
  const { data, error } = await supabase.rpc('pause_study_session', {
    p_session_id: sessionId,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível pausar a sessão.'),
    )
  }

  return normalizeSession(data)
}

export async function resumeStudySession(sessionId: string): Promise<StudySession> {
  const { data, error } = await supabase.rpc('resume_study_session', {
    p_session_id: sessionId,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível retomar a sessão.'),
    )
  }

  return normalizeSession(data)
}

export async function completeStudySession(
  input: CompleteStudySessionInput,
): Promise<StudySession> {
  assertRateLimit('sessions:complete', { maxRequests: 15, windowMs: 60_000 })
  const { data, error } = await supabase.rpc('complete_study_session', {
    p_session_id: input.session_id,
    p_duration_minutes: input.duration_minutes,
    p_book_id: input.book_id ?? undefined,
    p_content_topic: input.content_topic ?? undefined,
    p_pages_read: input.pages_read ?? undefined,
    p_video_minutes: input.video_minutes ?? undefined,
    p_questions_total: input.questions_total ?? undefined,
    p_questions_correct: input.questions_correct ?? undefined,
    p_is_review: input.is_review,
    p_notes: input.notes ?? undefined,
    p_complete_activity: input.complete_activity,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível salvar a sessão de estudo.'),
    )
  }

  return normalizeSession(data)
}

export async function discardStudySession(sessionId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('discard_study_session', {
    p_session_id: sessionId,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível descartar a sessão.'),
    )
  }

  return Boolean(data)
}

export async function updateStudySession(
  sessionId: string,
  input: UpdateStudySessionInput,
): Promise<StudySession> {
  const { data, error } = await supabase.rpc('update_study_session', {
    p_session_id: sessionId,
    p_goal_id: input.goal_id || undefined,
    p_course_id: input.course_id || undefined,
    p_activity_id: input.activity_id || undefined,
    p_book_id: input.book_id || undefined,
    p_content_topic: input.content_topic?.trim() || undefined,
    p_duration_minutes: input.duration_minutes,
    p_pages_read: input.pages_read ?? undefined,
    p_video_minutes: input.video_minutes ?? undefined,
    p_questions_total: input.questions_total ?? undefined,
    p_questions_correct: input.questions_correct ?? undefined,
    p_is_review: input.is_review,
    p_notes: input.notes?.trim() || undefined,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível salvar as alterações da sessão.'),
    )
  }

  return normalizeSession(data)
}

export async function softDeleteStudySession(sessionId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('soft_delete_study_session', {
    p_session_id: sessionId,
  })

  if (error) {
    throw new Error(
      getSessionErrorMessage(error, 'Não foi possível excluir a sessão.'),
    )
  }

  return Boolean(data)
}
