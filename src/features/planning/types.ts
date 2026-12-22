import type { Tables } from '@/types/database'

export type ActivityRow = Tables<'activities'>

export type ActivityType =
  | 'lesson'
  | 'reading'
  | 'questions'
  | 'review'
  | 'mock_exam'
  | 'project'
  | 'other'

export type ActivityColorGroup = 'lesson' | 'review' | 'practice' | 'mock_exam'

export type ActivityPriority = 'low' | 'medium' | 'high'

export type ActivityStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled'

export type DisplayActivityStatus =
  | 'overdue'
  | 'pending_today'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rescheduled'
  | 'planned'

export type PlanningViewMode = 'calendar' | 'list'

export interface Activity extends Omit<
  ActivityRow,
  'activity_type' | 'priority' | 'status'
> {
  activity_type: ActivityType
  priority: ActivityPriority
  status: ActivityStatus
}

export interface CreateActivityInput {
  title: string
  activity_type: ActivityType
  priority: ActivityPriority
  scheduled_date: string
  start_time?: string | null
  estimated_minutes?: number | null
  goal_id?: string | null
  course_id?: string | null
  description?: string | null
}

export interface UpdateActivityInput extends CreateActivityInput {
  status?: ActivityStatus
}

export interface LinkedActivitiesCount {
  total: number
  open: number
}
