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
