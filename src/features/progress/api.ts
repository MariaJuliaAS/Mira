import { supabase } from '@/lib/supabase'
import type {
  ProgressFinishedBook,
  ProgressGoal,
  ProgressSession,
  ProgressSnapshot,
  StudyGoalHistoryEntry,
} from './types'

const PROGRESS_SESSION_COLUMNS =
  'id, session_date, duration_minutes, is_review, pages_read, video_minutes, questions_total, questions_correct, goal_id'

const GOAL_HISTORY_COLUMNS =
  'id, valid_from, daily_hours_goal, weekly_days_goal, weekly_hours_goal'

const PROGRESS_GOAL_COLUMNS = 'id, title, status'
const FINISHED_BOOK_COLUMNS = 'id, title, finished_at'

const PAGE_SIZE = 1000
const VALID_GOAL_STATUSES = ['active', 'paused', 'completed', 'archived'] as const

function toNonNegativeInt(value: number | null | undefined): number {
  const n = Number(value ?? 0)
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0
}

function getProgressErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return fallback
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
        getProgressErrorMessage(error, 'Não foi possível carregar suas sessões de estudo.'),
      )
    }

    const batch = data ?? []
    for (const row of batch) {
      rows.push({
        id: row.id,
        session_date: row.session_date,
        duration_minutes: toNonNegativeInt(row.duration_minutes),
        is_review: Boolean(row.is_review),
        pages_read: toNonNegativeInt(row.pages_read),
        video_minutes: toNonNegativeInt(row.video_minutes),
        questions_total: toNonNegativeInt(row.questions_total),
        questions_correct: toNonNegativeInt(row.questions_correct),
        goal_id: row.goal_id,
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
      getProgressErrorMessage(error, 'Não foi possível carregar o histórico de metas.'),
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

async function listProgressGoals(): Promise<ProgressGoal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select(PROGRESS_GOAL_COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(
      getProgressErrorMessage(error, 'Não foi possível carregar seus objetivos.'),
    )
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    status: VALID_GOAL_STATUSES.includes(row.status as ProgressGoal['status'])
      ? (row.status as ProgressGoal['status'])
      : 'active',
  }))
}

async function listFinishedBooks(): Promise<ProgressFinishedBook[]> {
  const { data, error } = await supabase
    .from('books')
    .select(FINISHED_BOOK_COLUMNS)
    .eq('status', 'finished')
    .is('deleted_at', null)
    .not('finished_at', 'is', null)
    .order('finished_at', { ascending: true })

  if (error) {
    throw new Error(
      getProgressErrorMessage(error, 'Não foi possível carregar seus livros concluídos.'),
    )
  }

  return (data ?? [])
    .filter((row): row is { id: string; title: string; finished_at: string } =>
      Boolean(row.finished_at),
    )
    .map((row) => ({
      id: row.id,
      title: row.title,
      finished_at: row.finished_at,
    }))
}

export async function fetchProgressSnapshot(): Promise<ProgressSnapshot> {
  const [sessions, goalHistory, goals, finishedBooks] = await Promise.all([
    listAllCompletedSessions(),
    listGoalHistory(),
    listProgressGoals(),
    listFinishedBooks(),
  ])

  return { sessions, goalHistory, goals, finishedBooks }
}
