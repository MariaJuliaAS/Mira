import type {
  Activity,
  ActivityColorGroup,
  ActivityPriority,
  ActivityStatus,
  ActivityType,
  DisplayActivityStatus,
} from './types'

export const ACTIVITY_TYPE_OPTIONS: {
  value: ActivityType
  label: string
  colorGroup: ActivityColorGroup
}[] = [
  { value: 'lesson', label: 'Aula', colorGroup: 'lesson' },
  { value: 'reading', label: 'Leitura', colorGroup: 'lesson' },
  { value: 'questions', label: 'Resolução de questões', colorGroup: 'practice' },
  { value: 'review', label: 'Revisão', colorGroup: 'review' },
  { value: 'mock_exam', label: 'Simulado', colorGroup: 'mock_exam' },
  { value: 'project', label: 'Prática', colorGroup: 'practice' },
  { value: 'other', label: 'Outro', colorGroup: 'practice' },
]

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  lesson: 'Aula',
  reading: 'Leitura',
  questions: 'Resolução de questões',
  review: 'Revisão',
  mock_exam: 'Simulado',
  project: 'Prática',
  other: 'Outro',
}

export const ACTIVITY_COLOR_GROUP_BY_TYPE: Record<ActivityType, ActivityColorGroup> = {
  lesson: 'lesson',
  reading: 'lesson',
  questions: 'practice',
  review: 'review',
  mock_exam: 'mock_exam',
  project: 'practice',
  other: 'practice',
}

export const ACTIVITY_COLOR_GROUPS: {
  id: ActivityColorGroup
  label: string
  dotClass: string
  borderClass: string
  bgClass: string
  chipBgClass: string
}[] = [
  {
    id: 'lesson',
    label: 'Aula',
    dotClass: 'bg-butter-700',
    borderClass: 'border-l-butter-700',
    bgClass: 'bg-butter-150',
    chipBgClass: 'bg-butter-150',
  },
  {
    id: 'review',
    label: 'Revisão',
    dotClass: 'bg-success',
    borderClass: 'border-l-success',
    bgClass: 'bg-success-bg',
    chipBgClass: 'bg-success-bg',
  },
  {
    id: 'practice',
    label: 'Prática',
    dotClass: 'bg-[#6C8199]',
    borderClass: 'border-l-[#6C8199]',
    bgClass: 'bg-[#E6ECF2]',
    chipBgClass: 'bg-[#E6ECF2]',
  },
  {
    id: 'mock_exam',
    label: 'Simulado',
    dotClass: 'bg-[#7B6FA3]',
    borderClass: 'border-l-[#7B6FA3]',
    bgClass: 'bg-[#EEEBF5]',
    chipBgClass: 'bg-[#EEEBF5]',
  },
]

export const ACTIVITY_COLOR_GROUP_MAP = Object.fromEntries(
  ACTIVITY_COLOR_GROUPS.map((group) => [group.id, group]),
) as Record<ActivityColorGroup, (typeof ACTIVITY_COLOR_GROUPS)[number]>

export const ACTIVITY_PRIORITY_OPTIONS: {
  value: ActivityPriority
  label: string
  dotClass: string
  textClass: string
}[] = [
  { value: 'low', label: 'Baixa', dotClass: 'bg-ink-disabled', textClass: 'text-ink-muted' },
  { value: 'medium', label: 'Média', dotClass: 'bg-butter-700', textClass: 'text-butter-text' },
  { value: 'high', label: 'Alta', dotClass: 'bg-danger', textClass: 'text-danger' },
]

export const ACTIVITY_PRIORITY_MAP = Object.fromEntries(
  ACTIVITY_PRIORITY_OPTIONS.map((opt) => [opt.value, opt]),
) as Record<ActivityPriority, (typeof ACTIVITY_PRIORITY_OPTIONS)[number]>

export const DISPLAY_STATUS_CONFIG: Record<
  DisplayActivityStatus,
  {
    label: string
    bgClass: string
    textClass: string
    dotClass: string
  }
> = {
  overdue: {
    label: 'Atrasada',
    bgClass: 'bg-danger-bg',
    textClass: 'text-danger',
    dotClass: 'bg-danger',
  },
  pending_today: {
    label: 'Pendente',
    bgClass: 'bg-butter-100',
    textClass: 'text-butter-text',
    dotClass: 'bg-butter-700',
  },
  in_progress: {
    label: 'Em andamento',
    bgClass: 'bg-butter-100',
    textClass: 'text-butter-text',
    dotClass: 'bg-butter-700',
  },
  completed: {
    label: 'Concluída',
    bgClass: 'bg-success-bg',
    textClass: 'text-success-text',
    dotClass: 'bg-success',
  },
  cancelled: {
    label: 'Cancelada',
    bgClass: 'bg-sand-100',
    textClass: 'text-ink-muted',
    dotClass: 'bg-ink-disabled',
  },
  rescheduled: {
    label: 'Reagendada',
    bgClass: 'bg-sand-100',
    textClass: 'text-ink-muted',
    dotClass: 'bg-ink-disabled',
  },
  planned: {
    label: 'Planejada',
    bgClass: 'bg-butter-200',
    textClass: 'text-foreground',
    dotClass: 'bg-butter-600',
  },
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

const WEEKDAYS_SHORT_PT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
const WEEKDAYS_LONG_PT = [
  'DOMINGO',
  'SEGUNDA',
  'TERÇA',
  'QUARTA',
  'QUINTA',
  'SEXTA',
  'SÁBADO',
]
const WEEKDAYS_TITLE_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function getTodayInTimezone(timezone?: string | null): string {
  const tz = timezone?.trim() || 'America/Fortaleza'
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date())

    const year = parts.find((p) => p.type === 'year')?.value
    const month = parts.find((p) => p.type === 'month')?.value
    const day = parts.find((p) => p.type === 'day')?.value
    if (year && month && day) return `${year}-${month}-${day}`
  } catch {
    // fallback para data local
  }
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getCurrentMinutesInTimezone(timezone?: string | null): number {
  const tz = timezone?.trim() || 'America/Fortaleza'
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date())
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0')
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0')
    return h * 60 + m
  } catch {
    const now = new Date()
    return now.getHours() * 60 + now.getMinutes()
  }
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1))
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return formatIsoDate(date)
}

export function getWeekDays(anchorIso: string): {
  iso: string
  dayNumber: number
  shortWeekday: string
  longWeekday: string
  titleWeekday: string
  shortDate: string
}[] {
  const date = parseIsoDate(anchorIso)
  const utcDay = date.getUTCDay() // 0 = Dom, 1 = Seg ...
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay
  const monday = addDays(anchorIso, diffToMonday)

  return Array.from({ length: 7 }, (_, index) => {
    const iso = addDays(monday, index)
    const d = parseIsoDate(iso)
    const dow = d.getUTCDay()
    const dayNum = d.getUTCDate()
    const monthLabel = MONTHS_SHORT_PT[d.getUTCMonth()] ?? ''
    return {
      iso,
      dayNumber: dayNum,
      shortWeekday: WEEKDAYS_SHORT_PT[dow],
      longWeekday: WEEKDAYS_LONG_PT[dow],
      titleWeekday: WEEKDAYS_TITLE_PT[dow],
      shortDate: `${dayNum} ${monthLabel}`,
    }
  })
}

export function formatWeekRangeLabel(startIso: string, endIso: string): string {
  const start = parseIsoDate(startIso)
  const end = parseIsoDate(endIso)
  const startDay = start.getUTCDate()
  const endDay = end.getUTCDate()
  const startMonth = MONTHS_SHORT_PT[start.getUTCMonth()]
  const endMonth = MONTHS_SHORT_PT[end.getUTCMonth()]
  const startYear = start.getUTCFullYear()
  const endYear = end.getUTCFullYear()

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay} – ${endDay} ${endMonth} ${endYear}`
  }
  if (startYear === endYear) {
    return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`
  }
  return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`
}

export function formatShortDatePt(iso: string): string {
  const d = parseIsoDate(iso)
  const dow = WEEKDAYS_TITLE_PT[d.getUTCDay()]
  return `${dow}, ${d.getUTCDate()} ${MONTHS_SHORT_PT[d.getUTCMonth()]}`
}

export function formatDayMonthPt(iso: string): string {
  const d = parseIsoDate(iso)
  return `${d.getUTCDate()} ${MONTHS_SHORT_PT[d.getUTCMonth()]}`
}

export function formatTimeShort(timeStr: string | null | undefined): string | null {
  if (!timeStr) return null
  const [h, m] = timeStr.split(':')
  if (h === undefined || m === undefined) return null
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`
}

export function parseTimeToMinutes(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null
  const [hStr, mStr] = timeStr.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatDurationPt(minutes: number | null | undefined): string | null {
  if (minutes == null || minutes <= 0) return null
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h}h`
  return `${h}h ${String(m).padStart(2, '0')}`
}

export function formatPopoverSchedule(
  scheduledDate: string,
  startTime: string | null,
  estimatedMinutes: number | null,
): string {
  const datePart = formatShortDatePt(scheduledDate)
  const timeShort = formatTimeShort(startTime)
  const durationLabel = formatDurationPt(estimatedMinutes)

  if (timeShort && estimatedMinutes && estimatedMinutes > 0) {
    const startMin = parseTimeToMinutes(startTime) ?? 0
    const endShort = formatMinutesToTime(startMin + estimatedMinutes)
    return `${datePart} · ${timeShort} – ${endShort} · ${durationLabel}`
  }
  if (timeShort) return `${datePart} · ${timeShort}`
  if (durationLabel) return `${datePart} · ${durationLabel}`
  return datePart
}

/**
 * Interpreta entradas livres de duração como "1h 30", "1h30", "2h", "45 min", "90" ou "01:30".
 * Retorna minutos inteiros (> 0) ou null se inválido/vazio.
 */
export function parseDurationToMinutes(raw: string): number | null {
  const clean = raw.trim().toLowerCase()
  if (!clean) return null

  const colonMatch = clean.match(/^(\d{1,2}):(\d{1,2})$/)
  if (colonMatch) {
    const h = Number(colonMatch[1])
    const m = Number(colonMatch[2])
    if (m >= 60) return null
    const total = h * 60 + m
    return total > 0 ? total : null
  }

  const hmMatch = clean.match(/^(\d+(?:[.,]\d+)?)\s*h(?:\s*(\d+)\s*(?:m|min)?)?$/)
  if (hmMatch) {
    const hours = Number(hmMatch[1].replace(',', '.'))
    const mins = hmMatch[2] ? Number(hmMatch[2]) : 0
    if (Number.isNaN(hours) || Number.isNaN(mins)) return null
    const total = Math.round(hours * 60 + mins)
    return total > 0 ? total : null
  }

  const minMatch = clean.match(/^(\d+)\s*(?:m|min|mins|minutos?)?$/)
  if (minMatch) {
    const total = Number(minMatch[1])
    return total > 0 ? total : null
  }

  return null
}

export function isOpenActivityStatus(status: ActivityStatus): boolean {
  return status === 'planned' || status === 'in_progress'
}

export function getDisplayActivityStatus(
  activity: Pick<Activity, 'status' | 'scheduled_date' | 'rescheduled_count'>,
  todayIso: string,
): DisplayActivityStatus {
  if (activity.status === 'completed') return 'completed'
  if (activity.status === 'cancelled') return 'cancelled'
  if (activity.scheduled_date < todayIso) return 'overdue'
  if (activity.scheduled_date === todayIso) return 'pending_today'
  if (activity.status === 'in_progress') return 'in_progress'
  if (activity.rescheduled_count > 0) return 'rescheduled'
  return 'planned'
}

export function getNextWeekdayIso(todayIso: string, targetDow: number): string {
  // targetDow: 0 = Dom, 1 = Seg, ..., 6 = Sáb
  const d = parseIsoDate(todayIso)
  const currentDow = d.getUTCDay()
  let diff = (targetDow - currentDow + 7) % 7
  if (diff === 0) diff = 7
  return addDays(todayIso, diff)
}
