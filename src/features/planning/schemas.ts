import { z } from 'zod'
import { parseDurationToMinutes } from './utils'

export const activityFormSchema = z.object({
  title: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 2, 'Informe um nome com pelo menos 2 caracteres.')
    .refine((v) => v.length <= 120, 'O nome pode ter no máximo 120 caracteres.'),
  activityType: z.enum([
    'lesson',
    'reading',
    'questions',
    'review',
    'mock_exam',
    'project',
    'other',
  ]),
  scheduledDate: z
    .string()
    .trim()
    .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v), 'Informe uma data válida.'),
  startTime: z
    .string()
    .trim()
    .refine(
      (v) => v.length === 0 || /^\d{2}:\d{2}$/.test(v),
      'Informe um horário válido (ex.: 14:00).',
    ),
  duration: z
    .string()
    .trim()
    .refine((v) => {
      if (!v) return true
      const mins = parseDurationToMinutes(v)
      return mins !== null && mins >= 1 && mins <= 1440
    }, 'Informe uma duração válida (ex.: 1h 30, 45 min ou 90).'),
  goalId: z.string(),
  courseId: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  description: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length <= 1000, 'A descrição pode ter no máximo 1000 caracteres.'),
})

export type ActivityFormValues = z.infer<typeof activityFormSchema>
