import type { ActivityType } from '@/features/planning/types'
import type { Tables } from '@/types/database'

export type StudySessionRow = Tables<'study_sessions'>

export type StudySessionStatus = 'in_progress' | 'paused' | 'completed'

export type StudySessionSource = 'timer' | 'manual'

export type StudySessionPeriodFilter = '7d' | '30d' | '90d' | 'all'

export interface StudySession extends Omit<StudySessionRow, 'status' | 'source'> {
  status: StudySessionStatus
  source: StudySessionSource
}

export interface CurrentStudyGoals {
  daily_hours_goal: number | null
  weekly_days_goal: number | null
  weekly_hours_goal: number | null
}

export interface SessionGoalRef {
  id: string
  title: string
  status: string
  deleted_at: string | null
}

export interface SessionCourseRef {
  id: string
  title: string
  platform: string | null
  goal_id: string | null
  completed_lessons: number
  total_lessons: number | null
  deleted_at: string | null
}

export interface SessionActivityRef {
  id: string
  title: string
  activity_type: ActivityType
  goal_id: string | null
  course_id: string | null
  status: string
  deleted_at: string | null
}

export interface SessionBookRef {
  id: string
  title: string
  author: string | null
  status: string
  goal_id: string | null
  course_id: string | null
  current_page: number
  total_pages: number | null
  deleted_at: string | null
}

export interface SessionEntityLookup {
  goalsById: Map<string, SessionGoalRef>
  coursesById: Map<string, SessionCourseRef>
  activitiesById: Map<string, SessionActivityRef>
  booksById: Map<string, SessionBookRef>
  goalsList: SessionGoalRef[]
  coursesList: SessionCourseRef[]
  activitiesList: SessionActivityRef[]
  booksList: SessionBookRef[]
}

export interface StartStudySessionInput {
  goal_id?: string | null
  course_id?: string | null
  activity_id?: string | null
  book_id?: string | null
  content_topic?: string | null
  session_date?: string | null
}

export interface CompleteStudySessionInput {
  session_id: string
  duration_minutes: number
  book_id?: string | null
  content_topic?: string | null
  pages_read?: number | null
  video_minutes?: number | null
  questions_total?: number | null
  questions_correct?: number | null
  is_review: boolean
  notes?: string | null
  complete_activity: boolean
}

export interface UpdateStudySessionInput {
  goal_id?: string | null
  course_id?: string | null
  activity_id?: string | null
  book_id?: string | null
  content_topic?: string | null
  duration_minutes: number
  pages_read?: number | null
  video_minutes?: number | null
  questions_total?: number | null
  questions_correct?: number | null
  is_review: boolean
  notes?: string | null
}
