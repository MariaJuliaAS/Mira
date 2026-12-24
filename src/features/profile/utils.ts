import type {
  CurrentStudyGoals,
  ProfileSummaryStats,
  TimezoneOption,
} from './types'

const MONTHS_PT = [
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
] as const

const PRIORITY_TIMEZONES = [
  'America/Sao_Paulo',
  'America/Fortaleza',
  'America/Recife',
  'America/Bahia',
  'America/Belem',
  'America/Manaus',
  'America/Cuiaba',
  'America/Porto_Velho',
  'America/Boa_Vista',
  'America/Rio_Branco',
  'America/Noronha',
  'UTC',
  'Europe/Lisbon',
  'Europe/London',
  'America/New_York',
] as const

const FALLBACK_TIMEZONES = [
  ...PRIORITY_TIMEZONES,
  'America/Argentina/Buenos_Aires',
  'America/Santiago',
  'America/Bogota',
  'America/Mexico_City',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/Madrid',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
] as const

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'M'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function formatMemberSincePt(createdAtIso: string | null | undefined): string {
  if (!createdAtIso) return ''
  const date = new Date(createdAtIso)
  if (Number.isNaN(date.getTime())) return ''
  const month = MONTHS_PT[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  if (!month || !year) return ''
  return `Membro desde ${month} de ${year}`
}

export function formatTotalStudiedLabel(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes))
  if (safe === 0) return '0h'
  const hours = Math.floor(safe / 60)
  const minutes = safe % 60
  if (hours === 0) return `${minutes} min`
  return `${hours}h ${String(minutes).padStart(2, '0')}`
}

function parseUtcDateMs(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return Date.UTC(year, month - 1, day)
}

export function computeLongestConsecutiveStreak(sessionDates: string[]): number {
  if (sessionDates.length === 0) return 0

  const uniqueMs = Array.from(
    new Set(
      sessionDates
        .map(parseUtcDateMs)
        .filter((value): value is number => value !== null),
    ),
  ).sort((a, b) => a - b)

  if (uniqueMs.length === 0) return 0

  let longest = 1
  let current = 1

  for (let i = 1; i < uniqueMs.length; i++) {
    if (uniqueMs[i] - uniqueMs[i - 1] === MS_PER_DAY) {
      current += 1
      if (current > longest) longest = current
    } else {
      current = 1
    }
  }

  return longest
}

export function computeProfileSummaryStats(
  sessions: Array<{ session_date: string; duration_minutes: number | null }>,
): ProfileSummaryStats {
  let totalMinutes = 0
  const dates: string[] = []

  for (const session of sessions) {
    const minutes = Number(session.duration_minutes ?? 0)
    if (Number.isFinite(minutes) && minutes > 0) {
      totalMinutes += Math.round(minutes)
    }
    if (session.session_date) {
      dates.push(session.session_date)
    }
  }

  return {
    totalMinutes,
    totalSessions: sessions.length,
    longestStreakDays: computeLongestConsecutiveStreak(dates),
  }
}

function formatTimezoneOffsetLabel(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    }).formatToParts(new Date())
    const offset = parts.find((part) => part.type === 'timeZoneName')?.value
    return offset ? `${timezone.replace(/_/g, ' ')} (${offset})` : timezone.replace(/_/g, ' ')
  } catch {
    return timezone.replace(/_/g, ' ')
  }
}

export function getTimezoneOptions(currentTimezone?: string | null): TimezoneOption[] {
  let supported: string[] = []
  try {
    const intlWithSupported = Intl as typeof Intl & {
      supportedValuesOf?: (key: string) => string[]
    }
    if (typeof intlWithSupported.supportedValuesOf === 'function') {
      supported = intlWithSupported.supportedValuesOf('timeZone')
    }
  } catch {
    supported = []
  }

  const baseList = supported.length > 0 ? supported : [...FALLBACK_TIMEZONES]
  const seen = new Set<string>()
  const ordered: string[] = []

  const pushUnique = (tz: string | null | undefined) => {
    const clean = tz?.trim()
    if (!clean || seen.has(clean)) return
    seen.add(clean)
    ordered.push(clean)
  }

  pushUnique(currentTimezone)
  for (const tz of PRIORITY_TIMEZONES) pushUnique(tz)
  for (const tz of baseList) pushUnique(tz)

  return ordered.map((value) => ({
    value,
    label: formatTimezoneOffsetLabel(value),
  }))
}

export function hasStudyGoalsChanged(
  current: CurrentStudyGoals | null,
  next: { dailyHoursGoal: number; weeklyDaysGoal: number; weeklyHoursGoal: number },
): boolean {
  if (!current) return true
  return (
    Math.abs(current.dailyHoursGoal - next.dailyHoursGoal) > 0.001 ||
    current.weeklyDaysGoal !== next.weeklyDaysGoal ||
    Math.abs(current.weeklyHoursGoal - next.weeklyHoursGoal) > 0.001
  )
}
