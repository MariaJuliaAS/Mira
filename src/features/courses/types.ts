import type { Tables } from '@/types/database'

export type CourseRow = Tables<'courses'>

export type CourseStatus = 'not_started' | 'in_progress' | 'completed'

export type CourseFilterTab = 'all' | CourseStatus

export interface Course extends Omit<CourseRow, 'status'> {
  status: CourseStatus
  signedCoverUrl?: string | null
}

export interface CreateCourseInput {
  goal_id?: string | null
  title: string
  platform?: string | null
  description?: string | null
  access_url?: string | null
  start_date?: string | null
  expected_end_date?: string | null
  total_hours?: number | null
  total_lessons?: number | null
  completed_lessons?: number
  cover_color?: string
  cover_icon?: string
}

export interface UpdateCourseInput {
  goal_id?: string | null
  title: string
  platform?: string | null
  description?: string | null
  access_url?: string | null
  start_date?: string | null
  expected_end_date?: string | null
  total_hours?: number | null
  total_lessons?: number | null
  completed_lessons?: number
  cover_path?: string | null
  cover_color?: string
  cover_icon?: string
}
