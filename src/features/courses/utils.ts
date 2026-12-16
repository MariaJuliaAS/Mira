import type { CourseStatus } from './types'

export const COURSE_STATUS_CONFIG: Record<
  CourseStatus,
  { label: string; bg: string; dot: string; text: string }
> = {
  not_started: {
    label: 'Não iniciado',
    bg: 'bg-sand-100',
    dot: 'bg-ink-disabled',
    text: 'text-ink-muted',
  },
  in_progress: {
    label: 'Em andamento',
    bg: 'bg-butter-100',
    dot: 'bg-butter-700',
    text: 'text-butter-text',
  },
  completed: {
    label: 'Concluído',
    bg: 'bg-success-bg',
    dot: 'bg-success',
    text: 'text-success-text',
  },
}

export interface CoverTheme {
  id: string
  label: string
  bg: string
  circle: string
  icon: string
}

export const COURSE_COVER_THEMES: CoverTheme[] = [
  {
    id: 'butter',
    label: 'Manteiga',
    bg: '#F5E1A0',
    circle: 'rgba(255, 253, 246, 0.38)',
    icon: '#24211A',
  },
  {
    id: 'sage',
    label: 'Sálvia',
    bg: '#E6EFE0',
    circle: 'rgba(255, 255, 255, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'blush',
    label: 'Areia rosada',
    bg: '#F6E4DB',
    circle: 'rgba(255, 255, 255, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'ink',
    label: 'Escuro',
    bg: '#24211A',
    circle: 'rgba(255, 255, 255, 0.08)',
    icon: '#F5E1A0',
  },
  {
    id: 'sand',
    label: 'Areia',
    bg: '#EFE6D2',
    circle: 'rgba(255, 255, 255, 0.48)',
    icon: '#24211A',
  },
  {
    id: 'cream',
    label: 'Creme',
    bg: '#FBF3D6',
    circle: 'rgba(245, 225, 160, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'gold',
    label: 'Dourado',
    bg: '#EBCB5F',
    circle: 'rgba(255, 253, 246, 0.3)',
    icon: '#24211A',
  },
]

export function getCoverTheme(colorKey: string | null | undefined): CoverTheme {
  return (
    COURSE_COVER_THEMES.find((t) => t.id === colorKey) ?? COURSE_COVER_THEMES[0]
  )
}

export function formatHoursShort(hours: number | null): string {
  if (hours == null || Number.isNaN(hours)) return 'Carga não informada'
  const rounded = Number(hours.toFixed(1))
  return `${String(rounded).replace('.', ',')} h`
}

export function formatDurationMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(safe / 60)
  const minutes = safe % 60
  if (hours === 0) return `${minutes} min`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${String(minutes).padStart(2, '0')}`
}

export function computeAveragePerLesson(
  totalHours: number | null,
  totalLessons: number | null,
): string | null {
  if (!totalHours || !totalLessons || totalHours <= 0 || totalLessons <= 0) {
    return null
  }
  const avgMinutes = (totalHours / totalLessons) * 60
  return formatDurationMinutes(avgMinutes)
}

export function computeRemainingHoursEstimate(
  totalHours: number | null,
  totalLessons: number | null,
  completedLessons: number,
): string | null {
  if (!totalHours || !totalLessons || totalHours <= 0 || totalLessons <= 0) {
    return null
  }
  const remaining = Math.max(0, totalLessons - completedLessons)
  const remainingMinutes = (totalHours / totalLessons) * remaining * 60
  return formatDurationMinutes(remainingMinutes)
}

export function computeCoursePercentage(
  completedLessons: number,
  totalLessons: number | null,
): number {
  if (!totalLessons || totalLessons <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((completedLessons / totalLessons) * 100)))
}
