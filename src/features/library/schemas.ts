import { z } from 'zod'

export const bookFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Informe o título do livro.')
      .max(160, 'O título pode ter no máximo 160 caracteres.'),
    author: z
      .string()
      .trim()
      .max(120, 'O autor pode ter no máximo 120 caracteres.')
      .optional()
      .or(z.literal('')),
    status: z.enum(['want_to_read', 'reading', 'finished']),
    total_pages: z
      .string()
      .trim()
      .optional()
      .or(z.literal(''))
      .refine(
        (val) => !val || (/^\d+$/.test(val) && Number(val) > 0),
        'Informe um total de páginas inteiro maior que zero.',
      ),
    cover_color: z.string().trim().min(1, 'Escolha uma cor de capa.'),
    description: z
      .string()
      .trim()
      .max(2000, 'A descrição pode ter no máximo 2000 caracteres.')
      .optional()
      .or(z.literal('')),
    goal_id: z.string().trim().optional().or(z.literal('')),
    course_id: z.string().trim().optional().or(z.literal('')),
    started_at: z.string().trim().optional().or(z.literal('')),
    finished_at: z.string().trim().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.started_at && data.finished_at) {
        return data.finished_at >= data.started_at
      }
      return true
    },
    {
      message: 'A data de conclusão não pode ser anterior à data de início.',
      path: ['finished_at'],
    },
  )

export type BookFormValues = z.infer<typeof bookFormSchema>
