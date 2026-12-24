export type ProgressTab = 'consistency' | 'reports'
export type HoursEvolutionMode = 'weeks' | 'months'
export type ReportPeriod = 'this_week' | 'last_30_days' | 'last_3_months'

export interface ProgressSession {
  id: string
  session_date: string
  duration_minutes: number
  is_review: boolean
  pages_read: number
  video_minutes: number
  questions_total: number
  questions_correct: number
  goal_id: string | null
}

export interface StudyGoalHistoryEntry {
  id: string
  valid_from: string
  daily_hours_goal: number
  weekly_days_goal: number
  weekly_hours_goal: number
}

export interface ProgressGoal {
  id: string
  title: string
  status: 'active' | 'paused' | 'completed' | 'archived'
}

export interface ProgressFinishedBook {
  id: string
  title: string
  finished_at: string
}

export interface ProgressSnapshot {
  sessions: ProgressSession[]
  goalHistory: StudyGoalHistoryEntry[]
  goals: ProgressGoal[]
  finishedBooks: ProgressFinishedBook[]
}

export type CalendarDayState = 'future' | 'rest' | 'studied_light' | 'studied_goal'

export interface CalendarDayCell {
  isoDate: string
  dayNumber: number
  state: CalendarDayState
  isToday: boolean
  totalMinutes: number
  sessionCount: number
}

export interface CalendarWeekRow {
  weekStart: string
  isCurrentWeek: boolean
  cells: (CalendarDayCell | null)[]
}

export interface WeekHistoryItem {
  weekStart: string
  label: string
  validDays: number
  goalDays: number
  status: 'in_progress' | 'met' | 'missed'
}

export interface HoursEvolutionPoint {
  key: string
  label: string
  tooltipLabel: string
  minutes: number
  isCurrent: boolean
}

export interface HoursEvolutionData {
  mode: HoursEvolutionMode
  points: HoursEvolutionPoint[]
  recentAvgMinutes: number
  initialAvgMinutes: number
  weeklyHoursGoal: number
}

export interface ReadingEvolutionPoint {
  key: string
  label: string
  tooltipLabel: string
  pagesRead: number
  isCurrent: boolean
}

export interface ReadingEvolutionData {
  mode: HoursEvolutionMode
  points: ReadingEvolutionPoint[]
  totalPagesRead: number
  finishedBooksCount: number
}

export interface ConsistencyViewModel {
  eyebrowMonthLabel: string
  monthTitle: string
  canGoNextMonth: boolean
  currentStreak: number
  bestStreak: number
  bestStreakMonthLabel: string | null
  currentWeekValidDays: number
  currentWeeklyDaysGoal: number
  isCurrentWeekGoalMet: boolean
  validDaysInMonth: number
  elapsedDaysInMonth: number
  monthReviewsCount: number
  monthReviewsMinutes: number
  monthNewStudyCount: number
  monthNewStudyMinutes: number
  monthTotalSessions: number
  newStudyPercent: number
  reviewPercent: number
  calendarWeeks: CalendarWeekRow[]
  weeklyHistory: WeekHistoryItem[]
}

export interface GoalTimeItem {
  id: string
  title: string
  minutes: number
  percent: number
}

export interface AccuracyPoint {
  key: string
  label: string
  tooltipLabel: string
  accuracyPercent: number
  questionsTotal: number
  questionsCorrect: number
}

export interface PerformanceReportViewModel {
  totalMinutes: number
  deltaPercent: number | null
  sessionCount: number
  avgSessionMinutes: number
  studiedDaysCount: number
  periodDaysLabel: string
  reviewCount: number
  reviewPercent: number
  pagesRead: number
  videoMinutes: number
  questionsTotal: number
  questionsCorrect: number
  questionsIncorrect: number
  accuracyPercent: number | null
  timeByGoal: GoalTimeItem[]
  accuracyPoints: AccuracyPoint[]
  firstAccuracyPercent: number | null
  lastAccuracyPercent: number | null
}
