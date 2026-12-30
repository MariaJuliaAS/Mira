const MONTH_SHORT_FMT = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
  timeZone: 'UTC',
})

const MONTH_LONG_FMT = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  timeZone: 'UTC',
})

const WEEKDAY_SHORT_FMT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  timeZone: 'UTC',
})

const WEEKDAY_LONG_FMT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  timeZone: 'UTC',
})

function capitalizeFirst(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function formatMonthShortPt(monthIndex0: number): string {
  const safeIndex = ((Math.trunc(monthIndex0) % 12) + 12) % 12
  return MONTH_SHORT_FMT.format(new Date(Date.UTC(2024, safeIndex, 1)))
    .replace(/\.$/, '')
    .toLowerCase()
}

export function formatMonthLongPt(
  monthIndex0: number,
  options?: { capitalize?: boolean },
): string {
  const safeIndex = ((Math.trunc(monthIndex0) % 12) + 12) % 12
  const raw = MONTH_LONG_FMT.format(new Date(Date.UTC(2024, safeIndex, 1))).toLowerCase()
  return options?.capitalize ? capitalizeFirst(raw) : raw
}

export function formatWeekdayShortPt(
  dayIndex0: number,
  style: 'upper' | 'title' = 'title',
): string {
  const safeDay = ((Math.trunc(dayIndex0) % 7) + 7) % 7
  const raw = WEEKDAY_SHORT_FMT.format(new Date(Date.UTC(2024, 0, 7 + safeDay))).replace(
    /\.$/,
    '',
  )
  return style === 'upper' ? raw.toUpperCase() : capitalizeFirst(raw.toLowerCase())
}

export function formatWeekdayLongPt(
  dayIndex0: number,
  style: 'title' | 'title-short' | 'upper-short' = 'title',
): string {
  const safeDay = ((Math.trunc(dayIndex0) % 7) + 7) % 7
  const raw = WEEKDAY_LONG_FMT.format(new Date(Date.UTC(2024, 0, 7 + safeDay)))
  if (style === 'title') return capitalizeFirst(raw.toLowerCase())
  const withoutFeira = raw.replace(/-feira$/i, '')
  return style === 'upper-short'
    ? withoutFeira.toUpperCase()
    : capitalizeFirst(withoutFeira.toLowerCase())
}

export const WEEKDAYS_SHORT_UPPER_PT: readonly string[] = [1, 2, 3, 4, 5, 6, 0].map(
  (dayIndex) => formatWeekdayShortPt(dayIndex, 'upper'),
)

export function formatDurationMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes))
  if (safe === 0) return '0h'
  const h = Math.floor(safe / 60)
  const m = safe % 60
  if (h === 0) return `${m} min`
  return `${h}h ${String(m).padStart(2, '0')}`
}
