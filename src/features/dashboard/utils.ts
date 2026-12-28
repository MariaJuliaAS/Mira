import type { Course } from '@/features/courses/types'
import type { Goal } from '@/features/goals/types'
import type { Book } from '@/features/library/types'
import type { Activity } from '@/features/planning/types'
import {
  addDays,
  formatDurationPt,
  formatMinutesToTime,
  formatShortDatePt,
  formatTimeShort,
  parseIsoDate,
  parseTimeToMinutes,
} from '@/features/planning/utils'
import type { ProgressSession, StudyGoalHistoryEntry } from '@/features/progress/types'
import {
  buildDayMap,
  computeStreaks,
  getSundayWeekBounds,
  resolveGoalForDate,
} from '@/features/progress/utils/progress'
import { formatMonthLongPt, formatMonthShortPt, formatWeekdayLongPt } from '@/lib/date'
import type {
  DashboardActivityItem,
  DashboardBookItem,
  DashboardConsistencyDayCell,
  DashboardConsistencySummary,
  DashboardCourseItem,
  DashboardSnapshot,
  DashboardViewModel,
  DashboardWeeklySummary,
  ShameCornerItem,
} from './types'

export function getLocalTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getCurrentLocalTimeHHMM(): string {
  const now = new Date()
  const h = String(now.getHours()).padStart(2, '0')
  const m = String(now.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

export function formatDashboardTodayLabel(todayIso: string): string {
  const d = parseIsoDate(todayIso)
  const weekday = formatWeekdayLongPt(d.getUTCDay(), 'title-short')
  const day = d.getUTCDate()
  const month = formatMonthLongPt(d.getUTCMonth())
  return `${weekday}, ${day} de ${month}`
}

function formatDashboardWeekRange(weekStart: string, weekEnd: string): string {
  const [, sm, sd] = weekStart.split('-').map(Number)
  const [, em, ed] = weekEnd.split('-').map(Number)
  if (sm === em) {
    return `${sd} a ${ed} de ${formatMonthLongPt((em || 1) - 1)}`
  }
  return `${sd} de ${formatMonthShortPt((sm || 1) - 1)} a ${ed} de ${formatMonthShortPt((em || 1) - 1)}`
}

function resolveContextLabel(
  activity: Activity,
  courseMap: Map<string, Course>,
  goalMap: Map<string, Goal>,
): string | null {
  if (activity.course_id) {
    const course = courseMap.get(activity.course_id)
    if (course) return course.title
  }
  if (activity.goal_id) {
    const goal = goalMap.get(activity.goal_id)
    if (goal) return goal.title
  }
  return null
}

function compareStartTimeAsc(a: Activity, b: Activity): number {
  const ta = formatTimeShort(a.start_time)
  const tb = formatTimeShort(b.start_time)
  if (ta && tb) return ta.localeCompare(tb)
  if (ta && !tb) return -1
  if (!ta && tb) return 1
  return a.created_at.localeCompare(b.created_at)
}

function formatActivityTimeRange(
  startTime: string | null | undefined,
  estimatedMinutes: number | null | undefined,
): string {
  const start = formatTimeShort(startTime)
  if (!start) return 'Sem horário'
  if (estimatedMinutes && estimatedMinutes > 0) {
    const startMin = parseTimeToMinutes(start)
    if (startMin !== null) {
      return `${start} – ${formatMinutesToTime(startMin + estimatedMinutes)}`
    }
  }
  return start
}

export function selectDailyPlanningActivities(
  activities: Activity[],
  todayIso: string,
  courseMap: Map<string, Course>,
  goalMap: Map<string, Goal>,
): DashboardActivityItem[] {
  return activities
    .filter((a) => a.scheduled_date === todayIso && a.status !== 'cancelled')
    .sort(compareStartTimeAsc)
    .map((activity) => ({
      activity,
      timeLabel: formatActivityTimeRange(activity.start_time, activity.estimated_minutes),
      durationLabel: formatDurationPt(activity.estimated_minutes),
      contextLabel: resolveContextLabel(activity, courseMap, goalMap),
    }))
}

export function selectShameCornerItems(
  activities: Activity[],
  todayIso: string,
  nowTimeHHMM: string,
  courseMap: Map<string, Course>,
  goalMap: Map<string, Goal>,
): { items: ShameCornerItem[]; totalCount: number } {
  const eligible = activities.filter((a) => {
    if (a.status !== 'planned' && a.status !== 'in_progress') return false
    if (a.scheduled_date < todayIso) return true
    if (a.scheduled_date === todayIso) {
      const start = formatTimeShort(a.start_time)
      return Boolean(start && start < nowTimeHHMM)
    }
    return false
  })

  eligible.sort((a, b) => {
    if (a.scheduled_date !== b.scheduled_date) {
      return a.scheduled_date.localeCompare(b.scheduled_date)
    }
    return compareStartTimeAsc(a, b)
  })

  const todayMs = parseIsoDate(todayIso).getTime()

  const mapped: ShameCornerItem[] = eligible.slice(0, 5).map((activity) => {
    const isTodayPending = activity.scheduled_date === todayIso
    const context = resolveContextLabel(activity, courseMap, goalMap)

    let badgeLabel = 'Pendente hoje'
    let subtitle = `Planejada para hoje, ${formatTimeShort(activity.start_time) ?? ''}`

    if (!isTodayPending) {
      const diffDays = Math.max(
        1,
        Math.round((todayMs - parseIsoDate(activity.scheduled_date).getTime()) / 86400000),
      )
      badgeLabel = diffDays === 1 ? '1 dia de atraso' : `${diffDays} dias de atraso`
      subtitle = `Prevista para ${formatShortDatePt(activity.scheduled_date)}`
    }

    if (context) {
      subtitle = `${subtitle} — ${context}`
    }

    return {
      activity,
      subtitle,
      badgeLabel,
      isTodayPending,
    }
  })

  return { items: mapped, totalCount: eligible.length }
}

export function selectDashboardCourses(courses: Course[]): DashboardCourseItem[] {
  const inProgress = courses.filter((c) => c.status === 'in_progress')
  const notStarted = courses.filter((c) => c.status === 'not_started')
  const selected = [...inProgress, ...notStarted].slice(0, 3)

  return selected.map((course) => {
    const total = course.total_lessons
    const completed = course.completed_lessons
    const hasTotal = total !== null && total > 0
    const percent = hasTotal
      ? Math.min(100, Math.round((completed / total) * 100))
      : null

    const lessonsLabel = hasTotal
      ? `${completed} de ${total} aulas concluídas`
      : `${completed} ${completed === 1 ? 'aula concluída' : 'aulas concluídas'}`

    return { course, percent, lessonsLabel }
  })
}

export function selectDashboardBooks(books: Book[]): DashboardBookItem[] {
  return books
    .filter((b) => b.status === 'reading')
    .slice(0, 3)
    .map((book) => {
      const total = book.total_pages
      const current = book.current_page
      const hasTotal = total !== null && total > 0
      const percent = hasTotal
        ? Math.min(100, Math.round((current / total) * 100))
        : null

      const pagesLabel = hasTotal
        ? `${current} de ${total} páginas lidas`
        : `${current} ${current === 1 ? 'página lida' : 'páginas lidas'}`

      return { book, percent, pagesLabel }
    })
}

export function computeDashboardWeeklyAndConsistency(
  sessions: ProgressSession[],
  goalHistory: StudyGoalHistoryEntry[],
  todayIso: string,
): { weeklySummary: DashboardWeeklySummary; consistency: DashboardConsistencySummary } {
  const dayMap = buildDayMap(sessions)
  const { weekStart, weekEnd } = getSundayWeekBounds(todayIso)
  const currentGoal = resolveGoalForDate(todayIso, goalHistory)

  let totalMinutes = 0
  let sessionCount = 0
  let studiedDaysCount = 0

  for (let d = 0; d < 7; d++) {
    const iso = addDays(weekStart, d)
    if (iso > todayIso) break
    const stats = dayMap.get(iso)
    if (stats && stats.count > 0) {
      totalMinutes += stats.minutes
      sessionCount += stats.count
      studiedDaysCount += 1
    }
  }

  const goalMinutes = Math.max(1, Math.round(currentGoal.weekly_hours_goal * 60))
  const percent = Math.min(100, Math.round((totalMinutes / goalMinutes) * 100))
  const remainingMinutes = Math.max(0, goalMinutes - totalMinutes)
  const isGoalMet = totalMinutes >= goalMinutes
  const averageSessionMinutes =
    sessionCount > 0 ? Math.round(totalMinutes / sessionCount) : null

  const { currentStreak, bestStreak } = computeStreaks(
    sessions,
    dayMap,
    goalHistory,
    todayIso,
  )

  const firstGridWeekStart = addDays(weekStart, -28)
  const weeks: DashboardConsistencyDayCell[][] = []
  for (let w = 0; w < 5; w++) {
    const ws = addDays(firstGridWeekStart, w * 7)
    const row: DashboardConsistencyDayCell[] = []
    for (let d = 0; d < 7; d++) {
      const iso = addDays(ws, d)
      let state: DashboardConsistencyDayCell['state'] = 'rest'
      if (iso > todayIso) {
        state = 'future'
      } else if ((dayMap.get(iso)?.count ?? 0) > 0) {
        state = 'studied'
      }
      row.push({
        isoDate: iso,
        state,
        isToday: iso === todayIso,
      })
    }
    weeks.push(row)
  }

  return {
    weeklySummary: {
      weekRangeLabel: formatDashboardWeekRange(weekStart, weekEnd),
      totalMinutes,
      goalHours: currentGoal.weekly_hours_goal,
      percent,
      remainingMinutes,
      isGoalMet,
      sessionCount,
      studiedDaysCount,
      averageSessionMinutes,
    },
    consistency: {
      weeklyDaysGoal: currentGoal.weekly_days_goal,
      currentWeekStudiedDays: studiedDaysCount,
      currentStreakDays: currentStreak,
      bestStreakDays: bestStreak,
      weeks,
    },
  }
}

export function buildDashboardViewModel(
  snapshot: DashboardSnapshot,
  todayIso: string,
  nowTimeHHMM: string,
): DashboardViewModel {
  const courseMap = new Map(snapshot.courses.map((c) => [c.id, c]))
  const goalMap = new Map(snapshot.goals.map((g) => [g.id, g]))

  const dailyPlanning = selectDailyPlanningActivities(
    snapshot.activities,
    todayIso,
    courseMap,
    goalMap,
  )
  const { items: shameCornerItems, totalCount: shameCornerTotalCount } =
    selectShameCornerItems(snapshot.activities, todayIso, nowTimeHHMM, courseMap, goalMap)
  const courses = selectDashboardCourses(snapshot.courses)
  const books = selectDashboardBooks(snapshot.books)
  const { weeklySummary, consistency } = computeDashboardWeeklyAndConsistency(
    snapshot.completedSessions,
    snapshot.goalHistory,
    todayIso,
  )

  return {
    todayLabel: formatDashboardTodayLabel(todayIso),
    hasActiveSession: Boolean(snapshot.activeSession),
    dailyPlanning,
    shameCornerItems,
    shameCornerTotalCount,
    courses,
    books,
    weeklySummary,
    consistency,
  }
}
