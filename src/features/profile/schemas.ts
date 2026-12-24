import { z } from 'zod'
import { MAX_DAILY_HOURS, MIN_DAILY_HOURS } from '@/features/onboarding/schemas'

export const AVATAR_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024

export function validateAvatarFile(file: File): string | null {
  if (!(AVATAR_ALLOWED_TYPES as readonly string[]).includes(file.type)) {
    return 'Envie uma imagem no formato JPG, PNG ou WebP.'
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return 'A foto de perfil deve ter no máximo 2 MB.'
  }
  return null
}

export function isValidTimezone(timezone: string): boolean {
  const trimmed = timezone.trim()
  if (!trimmed) return false
  try {
    Intl.DateTimeFormat(undefined, { timeZone: trimmed })
    return true
  } catch {
    return false
  }
}

export const personalInfoSchema = z.object({
  fullName: z
    .string()
    .transform((val) => val.trim())
    .refine(
      (val) => val.length >= 2,
      'Informe seu nome completo com pelo menos 2 caracteres.',
    )
    .refine(
      (val) => val.length <= 100,
      'O nome completo pode ter no máximo 100 caracteres.',
    ),
  timezone: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, 'Selecione um fuso horário.')
    .refine(isValidTimezone, 'Selecione um fuso horário válido.'),
})

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>

export const studyGoalsSchema = z
  .object({
    weeklyHoursGoal: z
      .number({ error: 'Informe a meta semanal de horas.' })
      .refine(Number.isFinite, 'Informe um número válido.')
      .min(MIN_DAILY_HOURS, 'A meta semanal de horas deve ser maior que zero.')
      .max(112, 'A meta semanal não pode ultrapassar 112 horas.'),
    weeklyDaysGoal: z
      .number({ error: 'Informe a meta semanal de dias.' })
      .int('A meta semanal de dias deve ser um número inteiro.')
      .min(1, 'Escolha entre 1 e 7 dias por semana.')
      .max(7, 'Escolha entre 1 e 7 dias por semana.'),
    dailyHoursGoal: z
      .number({ error: 'Informe a meta diária de horas.' })
      .refine(Number.isFinite, 'Informe um número válido.')
      .min(
        MIN_DAILY_HOURS,
        `A meta diária deve ser de pelo menos ${MIN_DAILY_HOURS.toString().replace('.', ',')}h.`,
      )
      .max(MAX_DAILY_HOURS, `A meta diária pode ter no máximo ${MAX_DAILY_HOURS}h.`),
  })
  .superRefine((values, ctx) => {
    if (values.weeklyHoursGoal < values.dailyHoursGoal) {
      ctx.addIssue({
        code: 'custom',
        path: ['weeklyHoursGoal'],
        message: 'A meta semanal de horas deve ser maior ou igual à meta diária.',
      })
    }
    const maxCoherentWeekly = values.weeklyDaysGoal * MAX_DAILY_HOURS
    if (values.weeklyHoursGoal > maxCoherentWeekly) {
      ctx.addIssue({
        code: 'custom',
        path: ['weeklyHoursGoal'],
        message: `Com ${values.weeklyDaysGoal} dias por semana, a meta semanal pode ser no máximo ${maxCoherentWeekly}h.`,
      })
    }
  })

export type StudyGoalsFormValues = z.infer<typeof studyGoalsSchema>

export const deleteAccountSchema = z.object({
  password: z
    .string()
    .refine((val) => val.trim().length > 0, 'Digite sua senha atual para confirmar.'),
})

export type DeleteAccountFormValues = z.infer<typeof deleteAccountSchema>
