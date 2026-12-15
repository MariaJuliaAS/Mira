import { z } from 'zod'

export const DAILY_HOURS_OPTIONS = [1, 2, 3, 4, 5] as const
export const MIN_DAILY_HOURS = 0.5
export const MAX_DAILY_HOURS = 16
export const WEEKLY_DAYS_OPTIONS = [3, 4, 5, 6, 7] as const

export const CATEGORY_SUGGESTIONS = [
  'Concurso público',
  'Residência',
  'Certificação',
  'Vaga de emprego',
] as const

export const DEFAULT_ONBOARDING_DAILY_HOURS = 2
export const DEFAULT_ONBOARDING_DAYS = 5
export const SKIP_DEFAULT_DAILY_HOURS = 1.5
export const SKIP_DEFAULT_DAYS = 4

export const onboardingGoalSchema = z.object({
  title: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length >= 2, 'Informe um nome com pelo menos 2 caracteres.')
    .refine((val) => val.length <= 120, 'O nome pode ter no máximo 120 caracteres.'),
  category: z
    .string()
    .transform((val) => val.trim())
    .refine(
      (val) => val.length === 0 || val.length >= 2,
      'A categoria precisa ter pelo menos 2 caracteres.',
    )
    .refine((val) => val.length <= 60, 'A categoria pode ter no máximo 60 caracteres.'),
  description: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length <= 1000, 'A descrição pode ter no máximo 1000 caracteres.'),
  targetDate: z.string(),
})

export type OnboardingGoalValues = z.infer<typeof onboardingGoalSchema>

const MONTHS_PT = [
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

export function computeWeeklyHours(dailyHours: number, weeklyDays: number): number {
  return Number((dailyHours * weeklyDays).toFixed(2))
}

export function formatHoursLabel(hoursValue: number): string {
  const totalMinutes = Math.round(hoursValue * 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${String(minutes).padStart(2, '0')}`
}

export function formatShortDatePt(isoDate: string): string | null {
  if (!isoDate) return null
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  const [year, month, day] = parts
  return `${String(day).padStart(2, '0')} ${MONTHS_PT[month - 1] ?? ''} ${year}`
}
