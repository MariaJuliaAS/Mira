import type { Course } from '@/features/courses/types'
import type { Goal } from '@/features/goals/types'
import type { Book } from '@/features/library/types'
import type { Activity } from '@/features/planning/types'
import type { ProgressSession, StudyGoalHistoryEntry } from '@/features/progress/types'
import type { StudySession } from '@/features/sessions/types'

export interface DashboardSnapshot {
  activities: Activity[]
  courses: Course[]
  books: Book[]
  goals: Goal[]
  activeSession: StudySession | null
  completedSessions: ProgressSession[]
  goalHistory: StudyGoalHistoryEntry[]
}

export interface DashboardActivityItem {
  activity: Activity
  timeLabel: string
  durationLabel: string | null
  contextLabel: string | null
}

export interface ShameCornerItem {
  activity: Activity
  subtitle: string
  badgeLabel: string
  isTodayPending: boolean
}

export interface DashboardCourseItem {
  course: Course
  percent: number | null
  lessonsLabel: string
}

export interface DashboardBookItem {
  book: Book
  percent: number | null
  pagesLabel: string
}

export interface DashboardWeeklySummary {
  weekRangeLabel: string
  totalMinutes: number
  goalHours: number
  percent: number
  remainingMinutes: number
  isGoalMet: boolean
  sessionCount: number
  studiedDaysCount: number
  averageSessionMinutes: number | null
}

export interface DashboardConsistencyDayCell {
  isoDate: string
  state: 'studied' | 'rest' | 'future'
  isToday: boolean
}

export interface DashboardConsistencySummary {
  weeklyDaysGoal: number
  currentWeekStudiedDays: number
  currentStreakDays: number
  bestStreakDays: number
  weeks: DashboardConsistencyDayCell[][]
}

export interface DashboardViewModel {
  todayLabel: string
  hasActiveSession: boolean
  dailyPlanning: DashboardActivityItem[]
  shameCornerItems: ShameCornerItem[]
  shameCornerTotalCount: number
  courses: DashboardCourseItem[]
  books: DashboardBookItem[]
  weeklySummary: DashboardWeeklySummary
  consistency: DashboardConsistencySummary
}
