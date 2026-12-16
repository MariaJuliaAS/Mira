import { z } from 'zod'

export const ALLOWED_COVER_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export const MAX_COVER_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB

export const courseFormSchema = z
  .object({
    title: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => v.length >= 2, 'Informe um nome com pelo menos 2 caracteres.')
      .refine((v) => v.length <= 120, 'O nome pode ter no máximo 120 caracteres.'),
    platform: z
      .string()
      .transform((v) => v.trim())
      .refine(
        (v) => v.length === 0 || v.length >= 2,
        'A plataforma precisa ter pelo menos 2 caracteres.',
      )
      .refine((v) => v.length <= 80, 'A plataforma pode ter no máximo 80 caracteres.'),
    goalId: z.string(),
    description: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => v.length <= 1000, 'A descrição pode ter no máximo 1000 caracteres.'),
    accessUrl: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => v.length <= 500, 'O link pode ter no máximo 500 caracteres.')
      .refine(
        (v) => v.length === 0 || /^https?:\/\/.+/i.test(v),
        'O link deve começar com http:// ou https://.',
      ),
    startDate: z.string(),
    expectedEndDate: z.string(),
    totalLessons: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => {
        if (!v) return true
        const n = Number(v)
        return Number.isInteger(n) && n >= 1
      }, 'Informe um número inteiro a partir de 1.'),
    totalHours: z
      .string()
      .transform((v) => v.trim().replace(',', '.').replace(/h$/i, '').trim())
      .refine((v) => {
        if (!v) return true
        const n = Number(v)
        return !Number.isNaN(n) && n > 0 && n <= 10000
      }, 'Informe uma carga horária entre 0,1 e 10000h.'),
    completedLessons: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => {
        if (!v) return true
        const n = Number(v)
        return Number.isInteger(n) && n >= 0
      }, 'Informe um número inteiro igual ou maior que 0.'),
    coverColor: z.string(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.expectedEndDate) {
        return data.expectedEndDate >= data.startDate
      }
      return true
    },
    {
      path: ['expectedEndDate'],
      message: 'A previsão de conclusão deve ser igual ou posterior à data de início.',
    },
  )
  .refine(
    (data) => {
      if (!data.totalLessons || !data.completedLessons) return true
      return Number(data.completedLessons) <= Number(data.totalLessons)
    },
    {
      path: ['completedLessons'],
      message: 'Não pode ser maior que a quantidade total de aulas.',
    },
  )

export type CourseFormValues = z.infer<typeof courseFormSchema>

export function validateCoverFile(file: File): string | null {
  if (
    !(ALLOWED_COVER_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return 'Formato inválido. Envie uma imagem PNG, JPG ou WebP.'
  }
  if (file.size > MAX_COVER_SIZE_BYTES) {
    return 'A imagem deve ter no máximo 2 MB.'
  }
  return null
}
