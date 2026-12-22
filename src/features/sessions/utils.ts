import { addDays, parseIsoDate } from '@/features/planning/utils'
import type { StudySession, StudySessionPeriodFilter } from './types'

const MONTHS_FULL_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

const WEEKDAYS_LONG_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

const WEEKDAYS_SHORT_TITLE_PT = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
]

export const PERIOD_FILTER_OPTIONS: {
  value: StudySessionPeriodFilter
  label: string
}[] = [
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: '90d', label: 'Últimos 3 meses' },
  { value: 'all', label: 'Todo o período' },
]

export function getPeriodStartDate(
  period: StudySessionPeriodFilter,
  todayIso: string,
): string | null {
  switch (period) {
    case '7d':
      return addDays(todayIso, -6)
    case '30d':
      return addDays(todayIso, -29)
    case '90d':
      return addDays(todayIso, -89)
    case 'all':
      return null
  }
}

export function getWeekBoundsForDate(isoDate: string): {
  weekStart: string
  weekEnd: string
} {
  const date = parseIsoDate(isoDate)
  const dow = date.getUTCDay()
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  const weekStart = addDays(isoDate, diffToMonday)
  const weekEnd = addDays(weekStart, 6)
  return { weekStart, weekEnd }
}

export function splitClockSeconds(totalSeconds: number): {
  hours: string
  minutes: string
  seconds: string
} {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  return {
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  }
}

export function formatClockHms(totalSeconds: number): string {
  const { hours, minutes, seconds } = splitClockSeconds(totalSeconds)
  return `${hours}:${minutes}:${seconds}`
}

export function formatMinutesSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatDurationCompact(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes))
  const h = Math.floor(safe / 60)
  const m = safe % 60
  if (h === 0) return `${m} min`
  return `${h}h ${String(m).padStart(2, '0')}`
}

export function formatDurationZeroPaddedHours(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes))
  const h = Math.floor(safe / 60)
  const m = safe % 60
  return `${h}h ${String(m).padStart(2, '0')}`
}

export function formatDurationHoursAndMinutesParts(minutes: number): {
  hours: number
  minutes: number
} {
  const safe = Math.max(0, Math.round(minutes))
  return {
    hours: Math.floor(safe / 60),
    minutes: safe % 60,
  }
}

export function computeElapsedSeconds(
  session: Pick<StudySession, 'status' | 'started_at' | 'paused_at' | 'paused_seconds' | 'tracked_seconds'>,
  nowMs: number,
): number {
  if (session.status === 'completed') {
    return session.tracked_seconds
  }
  const startedMs = new Date(session.started_at).getTime()
  const refMs =
    session.status === 'paused' && session.paused_at
      ? new Date(session.paused_at).getTime()
      : nowMs
  const rawSeconds = Math.floor((refMs - startedMs) / 1000)
  return Math.max(0, rawSeconds - session.paused_seconds)
}

export function computeCurrentPauseSeconds(
  session: Pick<StudySession, 'status' | 'paused_at'>,
  nowMs: number,
): number {
  if (session.status !== 'paused' || !session.paused_at) return 0
  const pausedMs = new Date(session.paused_at).getTime()
  return Math.max(0, Math.floor((nowMs - pausedMs) / 1000))
}

export function computeTotalPauseMinutes(
  session: Pick<StudySession, 'status' | 'paused_at' | 'paused_seconds'>,
  nowMs: number,
): number {
  const extra = computeCurrentPauseSeconds(session, nowMs)
  return Math.round((session.paused_seconds + extra) / 60)
}

export function formatTimeInTimezone(
  isoTimestamp: string | null | undefined,
  timezone?: string | null,
): string {
  if (!isoTimestamp) return '--:--'
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return '--:--'
  const tz = timezone?.trim() || 'America/Sao_Paulo'
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date)
  } catch {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }
}

export function formatLongDatePt(isoDate: string): string {
  const d = parseIsoDate(isoDate)
  const weekday = WEEKDAYS_LONG_PT[d.getUTCDay()]
  const day = d.getUTCDate()
  const month = MONTHS_FULL_PT[d.getUTCMonth()]
  const year = d.getUTCFullYear()
  return `${weekday}, ${day} de ${month} de ${year}`
}

export function formatGroupDatePt(isoDate: string): string {
  const d = parseIsoDate(isoDate)
  const weekday = WEEKDAYS_SHORT_TITLE_PT[d.getUTCDay()]
  const day = d.getUTCDate()
  const month = MONTHS_FULL_PT[d.getUTCMonth()]
  return `${weekday}, ${day} de ${month}`
}

export function formatBreadcrumbDatePt(isoDate: string): string {
  const d = parseIsoDate(isoDate)
  const day = d.getUTCDate()
  const month = MONTHS_FULL_PT[d.getUTCMonth()]
  return `${day} de ${month}`
}

export function formatRelativeRegisteredLabel(
  session: Pick<StudySession, 'session_date' | 'ended_at' | 'created_at'>,
  todayIso: string,
  timezone?: string | null,
): string {
  const timeStr = formatTimeInTimezone(session.ended_at ?? session.created_at, timezone)
  if (session.session_date === todayIso) {
    return `Sessão registrada hoje às ${timeStr}`
  }
  const yesterdayIso = addDays(todayIso, -1)
  if (session.session_date === yesterdayIso) {
    return `Sessão registrada ontem às ${timeStr}`
  }
  return `Sessão registrada em ${formatBreadcrumbDatePt(session.session_date)} às ${timeStr}`
}

export function computeAccuracyPercent(
  total: number | null | undefined,
  correct: number | null | undefined,
): number | null {
  if (total == null || correct == null || total <= 0) return null
  return Math.round((correct / total) * 100)
}

export interface SessionsAggregateSummary {
  totalMinutes: number
  sessionCount: number
  reviewCount: number
  pagesRead: number
  videoMinutes: number
  questionsTotal: number
  questionsCorrect: number
  accuracyPercent: number
}

export function summarizeSessions(sessions: StudySession[]): SessionsAggregateSummary {
  let totalMinutes = 0
  let reviewCount = 0
  let pagesRead = 0
  let videoMinutes = 0
  let questionsTotal = 0
  let questionsCorrect = 0

  for (const s of sessions) {
    totalMinutes += s.duration_minutes ?? 0
    if (s.is_review) reviewCount += 1
    pagesRead += s.pages_read ?? 0
    videoMinutes += s.video_minutes ?? 0
    if (s.questions_total != null && s.questions_correct != null) {
      questionsTotal += s.questions_total
      questionsCorrect += s.questions_correct
    }
  }

  const accuracyPercent =
    questionsTotal > 0 ? Math.round((questionsCorrect / questionsTotal) * 100) : 0

  return {
    totalMinutes,
    sessionCount: sessions.length,
    reviewCount,
    pagesRead,
    videoMinutes,
    questionsTotal,
    questionsCorrect,
    accuracyPercent,
  }
}

export interface WeeklyRhythmBucket {
  weekStart: string
  label: string
  minutes: number
  isCurrent: boolean
}

const MONTHS_SHORT_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

export function buildLastEightWeeksRhythm(
  sessions: StudySession[],
  todayIso: string,
): {
  buckets: WeeklyRhythmBucket[]
  averageMinutesPerWeek: number
  currentWeekMinutes: number
  maxMinutes: number
} {
  const { weekStart: currentWeekStart } = getWeekBoundsForDate(todayIso)

  const buckets: WeeklyRhythmBucket[] = []
  for (let i = 7; i >= 0; i--) {
    const start = addDays(currentWeekStart, -i * 7)
    const end = addDays(start, 6)
    const d = parseIsoDate(start)
    const label = `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS_SHORT_PT[d.getUTCMonth()] ?? ''}`
    const minutes = sessions
      .filter((s) => s.session_date >= start && s.session_date <= end)
      .reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0)

    buckets.push({
      weekStart: start,
      label,
      minutes,
      isCurrent: i === 0,
    })
  }

  const totalEightWeeks = buckets.reduce((acc, b) => acc + b.minutes, 0)
  const averageMinutesPerWeek = Math.round(totalEightWeeks / 8)
  const currentWeekMinutes = buckets[buckets.length - 1]?.minutes ?? 0
  const maxMinutes = buckets.reduce((max, b) => Math.max(max, b.minutes), 0)

  return {
    buckets,
    averageMinutesPerWeek,
    currentWeekMinutes,
    maxMinutes,
  }
}
