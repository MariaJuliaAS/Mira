import type { Course, CourseRow, CourseStatus } from '@/features/courses/types'
import type { Goal, GoalRow, GoalStatus } from '@/features/goals/types'
import type { Book, BookRow, BookStatus } from '@/features/library/types'
import type {
  Activity,
  ActivityPriority,
  ActivityRow,
  ActivityStatus,
  ActivityType,
} from '@/features/planning/types'
import type { ProgressSession, StudyGoalHistoryEntry } from '@/features/progress/types'
import { getActiveStudySession } from '@/features/sessions/api'
import { supabase } from '@/lib/supabase'
import type { DashboardSnapshot } from './types'

const ACTIVITY_COLUMNS =
  'id, user_id, goal_id, course_id, title, activity_type, priority, scheduled_date, start_time, estimated_minutes, description, status, rescheduled_count, last_rescheduled_at, completed_at, cancelled_at, deleted_at, created_at, updated_at'

const COURSE_COLUMNS =
  'id, user_id, goal_id, title, platform, description, access_url, start_date, expected_end_date, total_hours, total_lessons, completed_lessons, cover_path, cover_color, cover_icon, status, position, started_at, completed_at, deleted_at, created_at, updated_at'

const BOOK_COLUMNS =
  'id, user_id, goal_id, course_id, title, author, status, total_pages, current_page, cover_path, cover_color, description, rating, notes, started_at, finished_at, deleted_at, created_at, updated_at'

const GOAL_COLUMNS =
  'id, user_id, title, category, description, target_date, status, completed_at, archived_at, deleted_at, created_at, updated_at'

const PROGRESS_SESSION_COLUMNS = 'id, session_date, duration_minutes, is_review'

const GOAL_HISTORY_COLUMNS =
  'id, valid_from, daily_hours_goal, weekly_days_goal, weekly_hours_goal'

const PAGE_SIZE = 1000

function getDashboardErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return fallback
}

function toNonNegativeInt(value: number | null | undefined): number {
  const n = Number(value ?? 0)
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0
}

function normalizeActivity(row: ActivityRow): Activity {
  const validTypes: ActivityType[] = [
    'lesson',
    'reading',
    'questions',
    'review',
    'mock_exam',
    'project',
    'other',
  ]
  const validPriorities: ActivityPriority[] = ['low', 'medium', 'high']
  const validStatuses: ActivityStatus[] = ['planned', 'in_progress', 'completed', 'cancelled']

  return {
    ...row,
    activity_type: validTypes.includes(row.activity_type as ActivityType)
      ? (row.activity_type as ActivityType)
      : 'other',
    priority: validPriorities.includes(row.priority as ActivityPriority)
      ? (row.priority as ActivityPriority)
      : 'medium',
    status: validStatuses.includes(row.status as ActivityStatus)
      ? (row.status as ActivityStatus)
      : 'planned',
  }
}

function normalizeCourse(row: CourseRow): Course {
  const validStatuses: CourseStatus[] = ['not_started', 'in_progress', 'completed']
  return {
    ...row,
    status: validStatuses.includes(row.status as CourseStatus)
      ? (row.status as CourseStatus)
      : 'not_started',
    signedCoverUrl: null,
  }
}

function normalizeBook(row: BookRow): Book {
  const validStatuses: BookStatus[] = ['want_to_read', 'reading', 'finished']
  return {
    ...row,
    status: validStatuses.includes(row.status as BookStatus)
      ? (row.status as BookStatus)
      : 'want_to_read',
    signedCoverUrl: null,
  }
}

function normalizeGoal(row: GoalRow): Goal {
  const validStatuses: GoalStatus[] = ['active', 'paused', 'completed', 'archived']
  return {
    ...row,
    status: validStatuses.includes(row.status as GoalStatus)
      ? (row.status as GoalStatus)
      : 'active',
  }
}

async function listDashboardActivities(todayIso: string): Promise<Activity[]> {
  const { data, error } = await supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .is('deleted_at', null)
    .lte('scheduled_date', todayIso)
    .order('scheduled_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getDashboardErrorMessage(error, 'Não foi possível carregar suas atividades.'),
    )
  }

  return (data ?? []).map(normalizeActivity)
}

async function listDashboardCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .is('deleted_at', null)
    .order('position', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(getDashboardErrorMessage(error, 'Não foi possível carregar seus cursos.'))
  }

  return (data ?? []).map(normalizeCourse)
}

async function listDashboardReadingBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_COLUMNS)
    .eq('status', 'reading')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })
    .limit(3)

  if (error) {
    throw new Error(getDashboardErrorMessage(error, 'Não foi possível carregar seus livros.'))
  }

  return (data ?? []).map(normalizeBook)
}

async function listDashboardGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select(GOAL_COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(
      getDashboardErrorMessage(error, 'Não foi possível carregar seus objetivos.'),
    )
  }

  return (data ?? []).map(normalizeGoal)
}

async function listAllCompletedSessions(): Promise<ProgressSession[]> {
  const rows: ProgressSession[] = []
  let from = 0

  while (true) {
    const { data, error } = await supabase
      .from('study_sessions')
      .select(PROGRESS_SESSION_COLUMNS)
      .eq('status', 'completed')
      .is('deleted_at', null)
      .order('session_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      throw new Error(
        getDashboardErrorMessage(error, 'Não foi possível carregar suas sessões de estudo.'),
      )
    }

    const batch = data ?? []
    for (const row of batch) {
      rows.push({
        id: row.id,
        session_date: row.session_date,
        duration_minutes: toNonNegativeInt(row.duration_minutes),
        is_review: Boolean(row.is_review),
        pages_read: 0,
        video_minutes: 0,
        questions_total: 0,
        questions_correct: 0,
        goal_id: null,
      })
    }

    if (batch.length < PAGE_SIZE) break
    from += PAGE_SIZE
  }

  return rows
}

async function listGoalHistory(): Promise<StudyGoalHistoryEntry[]> {
  const { data, error } = await supabase
    .from('study_goal_history')
    .select(GOAL_HISTORY_COLUMNS)
    .order('valid_from', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getDashboardErrorMessage(error, 'Não foi possível carregar o histórico de metas.'),
    )
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    valid_from: row.valid_from,
    daily_hours_goal: Number(row.daily_hours_goal) || 2,
    weekly_days_goal: Number(row.weekly_days_goal) || 5,
    weekly_hours_goal: Number(row.weekly_hours_goal) || 12,
  }))
}

export async function fetchDashboardSnapshot(todayIso: string): Promise<DashboardSnapshot> {
  const [
    activities,
    courses,
    books,
    goals,
    activeSession,
    completedSessions,
    goalHistory,
  ] = await Promise.all([
    listDashboardActivities(todayIso),
    listDashboardCourses(),
    listDashboardReadingBooks(),
    listDashboardGoals(),
    getActiveStudySession(),
    listAllCompletedSessions(),
    listGoalHistory(),
  ])

  return {
    activities,
    courses,
    books,
    goals,
    activeSession,
    completedSessions,
    goalHistory,
  }
}
