import { z } from 'zod'

const optionalTrimmed = (min: number, max: number, minMsg: string, maxMsg: string) =>
  z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length === 0 || val.length >= min, minMsg)
    .refine((val) => val.length <= max, maxMsg)

export const createGoalSchema = z.object({
  title: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length >= 2, 'Informe um nome com pelo menos 2 caracteres.')
    .refine((val) => val.length <= 120, 'O nome pode ter no máximo 120 caracteres.'),
  category: optionalTrimmed(
    2,
    60,
    'A categoria precisa ter pelo menos 2 caracteres.',
    'A categoria pode ter no máximo 60 caracteres.',
  ),
  description: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length <= 1000, 'A descrição pode ter no máximo 1000 caracteres.'),
  targetDate: z.string(),
  noDeadline: z.boolean(),
})

export type CreateGoalFormValues = z.infer<typeof createGoalSchema>

export const editGoalSchema = createGoalSchema.extend({
  status: z.enum(['active', 'paused', 'completed', 'archived']),
})

export type EditGoalFormValues = z.infer<typeof editGoalSchema>
