import { addDays, formatIsoDate, parseIsoDate } from '@/features/planning/utils'
import {
  formatDurationMinutes,
  formatMonthLongPt,
  formatMonthShortPt,
} from '@/lib/date'
import type {
  AccuracyPoint,
  CalendarDayCell,
  CalendarWeekRow,
  ConsistencyViewModel,
  GoalTimeItem,
  HoursEvolutionData,
  HoursEvolutionMode,
  HoursEvolutionPoint,
  PerformanceReportViewModel,
  ProgressFinishedBook,
  ProgressGoal,
  ProgressSession,
  ReadingEvolutionData,
  ReadingEvolutionPoint,
  ReportPeriod,
  StudyGoalHistoryEntry,
  WeekHistoryItem,
} from '../types'

const DEFAULT_GOAL: Omit<StudyGoalHistoryEntry, 'id' | 'valid_from'> = {
  daily_hours_goal: 2,
  weekly_days_goal: 5,
  weekly_hours_goal: 12,
}

export { formatDurationMinutes as formatMinutesLabel }

export function formatMonthYearPt(year: number, month: number): string {
  return `${formatMonthLongPt(month - 1, { capitalize: true })} ${year}`.trim()
}

function formatMonthShortYearFromIso(iso: string): string {
  const [y, m] = iso.split('-').map(Number)
  return `${formatMonthShortPt((m || 1) - 1)}/${y}`
}

function formatDayMonthShort(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${d}/${m}`
}

function formatWeekRangeLabel(weekStart: string, weekEnd: string): string {
  const [, sm, sd] = weekStart.split('-').map(Number)
  const [, em, ed] = weekEnd.split('-').map(Number)
  const startMonth = formatMonthShortPt((sm || 1) - 1)
  const endMonth = formatMonthShortPt((em || 1) - 1)
  if (sm === em) {
    return `${String(sd).padStart(2, '0')} – ${String(ed).padStart(2, '0')} ${endMonth}`
  }
  return `${String(sd).padStart(2, '0')} ${startMonth} – ${String(ed).padStart(2, '0')} ${endMonth}`
}

export function getWeekBounds(isoDate: string): { weekStart: string; weekEnd: string } {
  const dow = parseIsoDate(isoDate).getUTCDay()
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  const weekStart = addDays(isoDate, diffToMonday)
  return { weekStart, weekEnd: addDays(weekStart, 6) }
}

export function resolveGoalForDate(
  isoDate: string,
  goalHistory: StudyGoalHistoryEntry[],
): Omit<StudyGoalHistoryEntry, 'id' | 'valid_from'> {
  if (goalHistory.length === 0) return DEFAULT_GOAL
  let match = goalHistory[0]
  for (const entry of goalHistory) {
    if (entry.valid_from <= isoDate) match = entry
    else break
  }
  return match
}

export function buildDayMap(sessions: ProgressSession[]) {
  const map = new Map<string, { minutes: number; count: number }>()
  for (const s of sessions) {
    const prev = map.get(s.session_date)
    if (prev) {
      prev.minutes += s.duration_minutes
      prev.count += 1
    } else {
      map.set(s.session_date, { minutes: s.duration_minutes, count: 1 })
    }
  }
  return map
}

export function computeStreaks(
  sessions: ProgressSession[],
  dayMap: Map<string, { minutes: number; count: number }>,
  goalHistory: StudyGoalHistoryEntry[],
  todayIso: string,
): { currentStreak: number; bestStreak: number; bestStreakMonthLabel: string | null } {
  if (sessions.length === 0) {
    return { currentStreak: 0, bestStreak: 0, bestStreakMonthLabel: null }
  }

  const { weekStart: todayWeekStart } = getWeekBounds(todayIso)
  const earliestWeekStart = getWeekBounds(sessions[0].session_date).weekStart

  let running = 0
  let best = 0
  let bestMonthLabel: string | null = null

  for (let ws = earliestWeekStart; ws <= todayWeekStart; ws = addDays(ws, 7)) {
    const we = addDays(ws, 6)
    let validDays = 0
    let lastStudiedIso: string | null = null

    for (let d = 0; d < 7; d++) {
      const iso = addDays(ws, d)
      if (iso > todayIso) break
      if ((dayMap.get(iso)?.count ?? 0) > 0) {
        validDays += 1
        lastStudiedIso = iso
      }
    }

    if (ws < todayWeekStart) {
      const goalDays = resolveGoalForDate(we, goalHistory).weekly_days_goal
      if (validDays >= goalDays) {
        running += validDays
        if (running >= best && running > 0) {
          best = running
          bestMonthLabel = formatMonthShortYearFromIso(lastStudiedIso ?? we)
        }
      } else {
        running = 0
      }
    } else {
      running += validDays
      if (running >= best && running > 0) {
        best = running
        bestMonthLabel = formatMonthShortYearFromIso(lastStudiedIso ?? todayIso)
      }
    }
  }

  return { currentStreak: running, bestStreak: best, bestStreakMonthLabel: bestMonthLabel }
}

export function computeConsistencyViewModel(
  sessions: ProgressSession[],
  goalHistory: StudyGoalHistoryEntry[],
  todayIso: string,
  selectedYear: number,
  selectedMonth: number,
): ConsistencyViewModel {
  const dayMap = buildDayMap(sessions)
  const { currentStreak, bestStreak, bestStreakMonthLabel } = computeStreaks(
    sessions,
    dayMap,
    goalHistory,
    todayIso,
  )

  const [todayYear, todayMonth, todayDay] = todayIso.split('-').map(Number)
  const { weekStart: todayWeekStart } = getWeekBounds(todayIso)
  const currentGoal = resolveGoalForDate(todayIso, goalHistory)

  let currentWeekValidDays = 0
  for (let d = 0; d < 7; d++) {
    const iso = addDays(todayWeekStart, d)
    if (iso > todayIso) break
    if ((dayMap.get(iso)?.count ?? 0) > 0) currentWeekValidDays += 1
  }

  const daysInMonth = new Date(Date.UTC(selectedYear, selectedMonth, 0)).getUTCDate()
  const monthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`
  const isCurrentMonth = selectedYear === todayYear && selectedMonth === todayMonth
  const isFutureMonth =
    selectedYear > todayYear || (selectedYear === todayYear && selectedMonth > todayMonth)
  const elapsedDaysInMonth = isCurrentMonth ? todayDay : isFutureMonth ? 0 : daysInMonth

  let validDaysInMonth = 0
  const firstDayIso = `${monthPrefix}-01`
  const leadingEmptyCells = (parseIsoDate(firstDayIso).getUTCDay() + 6) % 7
  const calendarWeeks: CalendarWeekRow[] = []
  let cells: (CalendarDayCell | null)[] = Array.from({ length: leadingEmptyCells }, () => null)

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${monthPrefix}-${String(day).padStart(2, '0')}`
    const stats = dayMap.get(iso)
    const count = stats?.count ?? 0
    const totalMinutes = stats?.minutes ?? 0
    const dailyGoalMinutes = resolveGoalForDate(iso, goalHistory).daily_hours_goal * 60

    let state: CalendarDayCell['state'] = 'rest'
    if (iso > todayIso) {
      state = 'future'
    } else if (count > 0) {
      validDaysInMonth += 1
      state = totalMinutes >= dailyGoalMinutes ? 'studied_goal' : 'studied_light'
    }

    cells.push({
      isoDate: iso,
      dayNumber: day,
      state,
      isToday: iso === todayIso,
      totalMinutes,
      sessionCount: count,
    })

    if (cells.length === 7) {
      const weekStart = getWeekBounds(iso).weekStart
      calendarWeeks.push({ weekStart, isCurrentWeek: weekStart === todayWeekStart, cells })
      cells = []
    }
  }

  if (cells.length > 0) {
    while (cells.length < 7) cells.push(null)
    const lastDayIso = `${monthPrefix}-${String(daysInMonth).padStart(2, '0')}`
    const weekStart = getWeekBounds(lastDayIso).weekStart
    calendarWeeks.push({ weekStart, isCurrentWeek: weekStart === todayWeekStart, cells })
  }

  const monthSessions = sessions.filter((s) => s.session_date.startsWith(monthPrefix))
  let monthReviewsCount = 0
  let monthReviewsMinutes = 0
  let monthNewStudyCount = 0
  let monthNewStudyMinutes = 0
  for (const s of monthSessions) {
    if (s.is_review) {
      monthReviewsCount += 1
      monthReviewsMinutes += s.duration_minutes
    } else {
      monthNewStudyCount += 1
      monthNewStudyMinutes += s.duration_minutes
    }
  }
  const monthTotalSessions = monthSessions.length
  const reviewPercent =
    monthTotalSessions > 0 ? Math.round((monthReviewsCount / monthTotalSessions) * 100) : 0
  const newStudyPercent = monthTotalSessions > 0 ? 100 - reviewPercent : 0

  const weeklyHistory: WeekHistoryItem[] = [...calendarWeeks].reverse().map((row) => {
    const weekEnd = addDays(row.weekStart, 6)
    let validDays = 0
    for (let d = 0; d < 7; d++) {
      const iso = addDays(row.weekStart, d)
      if (iso <= todayIso && (dayMap.get(iso)?.count ?? 0) > 0) validDays += 1
    }
    const goalDays = resolveGoalForDate(weekEnd, goalHistory).weekly_days_goal
    const status: WeekHistoryItem['status'] = row.isCurrentWeek
      ? validDays >= goalDays
        ? 'met'
        : 'in_progress'
      : validDays >= goalDays
        ? 'met'
        : 'missed'

    return {
      weekStart: row.weekStart,
      label: formatWeekRangeLabel(row.weekStart, weekEnd),
      validDays,
      goalDays,
      status,
    }
  })

  return {
    eyebrowMonthLabel: formatMonthYearPt(selectedYear, selectedMonth).toUpperCase(),
    monthTitle: formatMonthYearPt(selectedYear, selectedMonth),
    canGoNextMonth: selectedYear < todayYear || (selectedYear === todayYear && selectedMonth < todayMonth),
    currentStreak,
    bestStreak,
    bestStreakMonthLabel,
    currentWeekValidDays,
    currentWeeklyDaysGoal: currentGoal.weekly_days_goal,
    isCurrentWeekGoalMet: currentWeekValidDays >= currentGoal.weekly_days_goal,
    validDaysInMonth,
    elapsedDaysInMonth,
    monthReviewsCount,
    monthReviewsMinutes,
    monthNewStudyCount,
    monthNewStudyMinutes,
    monthTotalSessions,
    newStudyPercent,
    reviewPercent,
    calendarWeeks,
    weeklyHistory,
  }
}

export function computeHoursEvolution(
  sessions: ProgressSession[],
  goalHistory: StudyGoalHistoryEntry[],
  todayIso: string,
  mode: HoursEvolutionMode,
): HoursEvolutionData {
  const weeklyHoursGoal = resolveGoalForDate(todayIso, goalHistory).weekly_hours_goal

  if (mode === 'weeks') {
    const { weekStart: currentWeekStart } = getWeekBounds(todayIso)
    const points: HoursEvolutionPoint[] = []
    for (let i = 11; i >= 0; i--) {
      const ws = addDays(currentWeekStart, -i * 7)
      const we = addDays(ws, 6)
      const minutes = sessions
        .filter((s) => s.session_date >= ws && s.session_date <= we)
        .reduce((acc, s) => acc + s.duration_minutes, 0)
      points.push({
        key: ws,
        label: formatDayMonthShort(ws),
        tooltipLabel: formatWeekRangeLabel(ws, we),
        minutes,
        isCurrent: i === 0,
      })
    }
    const initialAvgMinutes = Math.round(
      points.slice(0, 4).reduce((acc, p) => acc + p.minutes, 0) / 4,
    )
    const recentAvgMinutes = Math.round(
      points.slice(-4).reduce((acc, p) => acc + p.minutes, 0) / 4,
    )
    return { mode, points, recentAvgMinutes, initialAvgMinutes, weeklyHoursGoal }
  }

  const [todayYear, todayMonth] = todayIso.split('-').map(Number)
  const points: HoursEvolutionPoint[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(todayYear, todayMonth - 1 - i, 1))
    const y = d.getUTCFullYear()
    const m = d.getUTCMonth() + 1
    const prefix = `${y}-${String(m).padStart(2, '0')}`
    const minutes = sessions
      .filter((s) => s.session_date.startsWith(prefix))
      .reduce((acc, s) => acc + s.duration_minutes, 0)
    points.push({
      key: prefix,
      label: `${formatMonthShortPt(m - 1)}/${String(y).slice(2)}`,
      tooltipLabel: formatMonthYearPt(y, m),
      minutes,
      isCurrent: i === 0,
    })
  }
  const initialAvgMinutes = Math.round(
    points.slice(0, 3).reduce((acc, p) => acc + p.minutes, 0) / 3,
  )
  const recentAvgMinutes = Math.round(
    points.slice(-3).reduce((acc, p) => acc + p.minutes, 0) / 3,
  )
  return { mode, points, recentAvgMinutes, initialAvgMinutes, weeklyHoursGoal }
}

export function computeReadingEvolution(
  sessions: ProgressSession[],
  finishedBooks: ProgressFinishedBook[],
  todayIso: string,
  mode: HoursEvolutionMode,
): ReadingEvolutionData {
  if (mode === 'weeks') {
    const { weekStart: currentWeekStart } = getWeekBounds(todayIso)
    const points: ReadingEvolutionPoint[] = []
    for (let i = 11; i >= 0; i--) {
      const ws = addDays(currentWeekStart, -i * 7)
      const we = addDays(ws, 6)
      const pagesRead = sessions
        .filter((s) => s.session_date >= ws && s.session_date <= we)
        .reduce((acc, s) => acc + s.pages_read, 0)
      points.push({
        key: ws,
        label: formatDayMonthShort(ws),
        tooltipLabel: formatWeekRangeLabel(ws, we),
        pagesRead,
        isCurrent: i === 0,
      })
    }
    const periodStart = addDays(currentWeekStart, -11 * 7)
    const periodEnd = addDays(currentWeekStart, 6)
    const totalPagesRead = points.reduce((acc, p) => acc + p.pagesRead, 0)
    const finishedBooksCount = finishedBooks.filter(
      (b) => b.finished_at >= periodStart && b.finished_at <= periodEnd,
    ).length
    return { mode, points, totalPagesRead, finishedBooksCount }
  }

  const [todayYear, todayMonth] = todayIso.split('-').map(Number)
  const points: ReadingEvolutionPoint[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(todayYear, todayMonth - 1 - i, 1))
    const y = d.getUTCFullYear()
    const m = d.getUTCMonth() + 1
    const prefix = `${y}-${String(m).padStart(2, '0')}`
    const pagesRead = sessions
      .filter((s) => s.session_date.startsWith(prefix))
      .reduce((acc, s) => acc + s.pages_read, 0)
    points.push({
      key: prefix,
      label: `${formatMonthShortPt(m - 1)}/${String(y).slice(2)}`,
      tooltipLabel: formatMonthYearPt(y, m),
      pagesRead,
      isCurrent: i === 0,
    })
  }
  const firstPrefix = points[0]?.key ?? ''
  const lastPrefix = points[points.length - 1]?.key ?? ''
  const totalPagesRead = points.reduce((acc, p) => acc + p.pagesRead, 0)
  const finishedBooksCount = finishedBooks.filter((b) => {
    const monthPrefix = b.finished_at.slice(0, 7)
    return monthPrefix >= firstPrefix && monthPrefix <= lastPrefix
  }).length
  return { mode, points, totalPagesRead, finishedBooksCount }
}

export function computePerformanceReport(
  sessions: ProgressSession[],
  goals: ProgressGoal[],
  todayIso: string,
  period: ReportPeriod,
  goalId: string | 'all',
): PerformanceReportViewModel {
  const { weekStart: todayWeekStart } = getWeekBounds(todayIso)
  const [start, end, prevStart, prevEnd, periodDaysLabel] =
    period === 'this_week'
      ? [
          todayWeekStart,
          todayIso,
          addDays(todayWeekStart, -7),
          addDays(todayIso, -7),
          'nesta semana',
        ]
      : period === 'last_30_days'
        ? [addDays(todayIso, -29), todayIso, addDays(todayIso, -59), addDays(todayIso, -30), 'nos últimos 30 dias']
        : [addDays(todayIso, -89), todayIso, addDays(todayIso, -179), addDays(todayIso, -90), 'nos últimos 3 meses']

  const byGoal = goalId === 'all' ? sessions : sessions.filter((s) => s.goal_id === goalId)
  const current = byGoal.filter((s) => s.session_date >= start && s.session_date <= end)
  const prevMinutes = byGoal
    .filter((s) => s.session_date >= prevStart && s.session_date <= prevEnd)
    .reduce((acc, s) => acc + s.duration_minutes, 0)

  let totalMinutes = 0
  let reviewCount = 0
  let pagesRead = 0
  let videoMinutes = 0
  let questionsTotal = 0
  let questionsCorrect = 0
  const studiedDays = new Set<string>()
  const goalMinutes = new Map<string, number>()
  const bucketMap = new Map<string, { label: string; tooltipLabel: string; total: number; correct: number }>()

  for (const s of current) {
    totalMinutes += s.duration_minutes
    if (s.is_review) reviewCount += 1
    pagesRead += s.pages_read
    videoMinutes += s.video_minutes
    questionsTotal += s.questions_total
    questionsCorrect += s.questions_correct
    studiedDays.add(s.session_date)

    const gKey = s.goal_id ?? '__none__'
    goalMinutes.set(gKey, (goalMinutes.get(gKey) ?? 0) + s.duration_minutes)

    if (s.questions_total > 0) {
      let bKey = s.session_date
      let bLabel = formatDayMonthShort(s.session_date)
      let bTooltip = bLabel
      if (period === 'last_30_days') {
        const { weekStart, weekEnd } = getWeekBounds(s.session_date)
        bKey = weekStart
        bLabel = formatDayMonthShort(weekStart)
        bTooltip = formatWeekRangeLabel(weekStart, weekEnd)
      } else if (period === 'last_3_months') {
        const [y, m] = s.session_date.split('-').map(Number)
        bKey = s.session_date.slice(0, 7)
        bLabel = `${formatMonthShortPt((m || 1) - 1)}/${String(y).slice(2)}`
        bTooltip = formatMonthYearPt(y, m)
      }
      const prevBucket = bucketMap.get(bKey)
      if (prevBucket) {
        prevBucket.total += s.questions_total
        prevBucket.correct += s.questions_correct
      } else {
        bucketMap.set(bKey, {
          label: bLabel,
          tooltipLabel: bTooltip,
          total: s.questions_total,
          correct: s.questions_correct,
        })
      }
    }
  }

  const sessionCount = current.length
  const deltaPercent =
    prevMinutes > 0 ? Math.round(((totalMinutes - prevMinutes) / prevMinutes) * 100) : null
  const avgSessionMinutes = sessionCount > 0 ? Math.round(totalMinutes / sessionCount) : 0
  const reviewPercent = sessionCount > 0 ? Math.round((reviewCount / sessionCount) * 100) : 0
  const questionsIncorrect = Math.max(0, questionsTotal - questionsCorrect)
  const accuracyPercent =
    questionsTotal > 0 ? Math.round((questionsCorrect / questionsTotal) * 100) : null

  const goalsById = new Map(goals.map((g) => [g.id, g.title]))
  const timeByGoal: GoalTimeItem[] = Array.from(goalMinutes.entries())
    .filter(([key, minutes]) => key !== '__none__' && minutes > 0)
    .map(([id, minutes]) => ({
      id,
      title: goalsById.get(id) ?? 'Objetivo removido',
      minutes,
      percent: totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0,
    }))
    .sort((a, b) => b.minutes - a.minutes)

  const noGoalMinutes = goalMinutes.get('__none__') ?? 0
  if (noGoalMinutes > 0) {
    timeByGoal.push({
      id: '__none__',
      title: 'Sem objetivo',
      minutes: noGoalMinutes,
      percent: totalMinutes > 0 ? Math.round((noGoalMinutes / totalMinutes) * 100) : 0,
    })
  }

  const accuracyPoints: AccuracyPoint[] = Array.from(bucketMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, val]) => ({
      key,
      label: val.label,
      tooltipLabel: val.tooltipLabel,
      accuracyPercent: Math.round((val.correct / val.total) * 100),
      questionsTotal: val.total,
      questionsCorrect: val.correct,
    }))

  return {
    totalMinutes,
    deltaPercent,
    sessionCount,
    avgSessionMinutes,
    studiedDaysCount: studiedDays.size,
    periodDaysLabel,
    reviewCount,
    reviewPercent,
    pagesRead,
    videoMinutes,
    questionsTotal,
    questionsCorrect,
    questionsIncorrect,
    accuracyPercent,
    timeByGoal,
    accuracyPoints,
    firstAccuracyPercent: accuracyPoints[0]?.accuracyPercent ?? null,
    lastAccuracyPercent: accuracyPoints[accuracyPoints.length - 1]?.accuracyPercent ?? null,
  }
}

export function getMonthDelta(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 }
}

export function getIsoTodayFallback(): string {
  return formatIsoDate(new Date())
}
