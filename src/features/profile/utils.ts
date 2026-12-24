import { formatDurationMinutes, formatMonthLongPt } from '@/lib/date'
import type { CurrentStudyGoals, ProfileSummaryStats } from './types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

export { formatDurationMinutes as formatTotalStudiedLabel }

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
  const month = formatMonthLongPt(date.getUTCMonth())
  const year = date.getUTCFullYear()
  if (!month || !year) return ''
  return `Membro desde ${month} de ${year}`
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
