import { z } from 'zod'

function parseOptionalNonNegInt(raw: string): number | null | typeof Number.NaN {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (!/^\d+$/.test(trimmed)) return Number.NaN
  return Number.parseInt(trimmed, 10)
}

function parseNonNegIntOrZero(raw: string): number {
  const trimmed = raw.trim()
  if (!trimmed) return 0
  if (!/^\d+$/.test(trimmed)) return Number.NaN
  return Number.parseInt(trimmed, 10)
}

const sessionMetricsBaseSchema = z.object({
  content_topic: z
    .string()
    .trim()
    .max(200, 'Use no máximo 200 caracteres no conteúdo estudado.'),
  duration_hours: z.string(),
  duration_minutes: z.string(),
  pages_read: z.string(),
  video_hours: z.string(),
  video_minutes: z.string(),
  questions_total: z.string(),
  questions_correct: z.string(),
  is_review: z.boolean(),
  notes: z.string().trim().max(2000, 'Use no máximo 2.000 caracteres nas observações.'),
})

function validateSessionMetrics(
  values: z.infer<typeof sessionMetricsBaseSchema>,
  ctx: z.RefinementCtx,
) {
  const durH = parseNonNegIntOrZero(values.duration_hours)
  const durM = parseNonNegIntOrZero(values.duration_minutes)

  if (Number.isNaN(durH) || durH < 0 || durH > 24) {
    ctx.addIssue({
      code: 'custom',
      path: ['duration_hours'],
      message: 'Informe horas válidas (0 a 24).',
    })
  }
  if (Number.isNaN(durM) || durM < 0 || durM > 59) {
    ctx.addIssue({
      code: 'custom',
      path: ['duration_minutes'],
      message: 'Informe minutos válidos (0 a 59).',
    })
  }

  const totalDuration =
    !Number.isNaN(durH) && !Number.isNaN(durM) ? durH * 60 + durM : Number.NaN

  if (!Number.isNaN(totalDuration)) {
    if (totalDuration < 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['duration_minutes'],
        message: 'O tempo estudado precisa ser de pelo menos 1 minuto.',
      })
    } else if (totalDuration > 1440) {
      ctx.addIssue({
        code: 'custom',
        path: ['duration_hours'],
        message: 'O tempo estudado não pode ultrapassar 24 horas.',
      })
    }
  }

  const pages = parseOptionalNonNegInt(values.pages_read)
  if (Number.isNaN(pages)) {
    ctx.addIssue({
      code: 'custom',
      path: ['pages_read'],
      message: 'Informe um número inteiro válido de páginas.',
    })
  }

  const hasVideoH = values.video_hours.trim() !== ''
  const hasVideoM = values.video_minutes.trim() !== ''
  if (hasVideoH || hasVideoM) {
    const vidH = parseNonNegIntOrZero(values.video_hours)
    const vidM = parseNonNegIntOrZero(values.video_minutes)
    if (Number.isNaN(vidH) || vidH < 0 || vidH > 24) {
      ctx.addIssue({
        code: 'custom',
        path: ['video_hours'],
        message: 'Informe horas válidas.',
      })
    }
    if (Number.isNaN(vidM) || vidM < 0 || vidM > 59) {
      ctx.addIssue({
        code: 'custom',
        path: ['video_minutes'],
        message: 'Informe minutos válidos (0 a 59).',
      })
    }
    if (!Number.isNaN(vidH) && !Number.isNaN(vidM) && !Number.isNaN(totalDuration)) {
      const totalVideo = vidH * 60 + vidM
      if (totalVideo > totalDuration) {
        ctx.addIssue({
          code: 'custom',
          path: ['video_minutes'],
          message: 'O tempo de vídeo não pode ultrapassar o tempo estudado da sessão.',
        })
      }
    }
  }

  const qTotal = parseOptionalNonNegInt(values.questions_total)
  const qCorrect = parseOptionalNonNegInt(values.questions_correct)
  if (Number.isNaN(qTotal)) {
    ctx.addIssue({
      code: 'custom',
      path: ['questions_total'],
      message: 'Informe um número inteiro válido.',
    })
  }
  if (Number.isNaN(qCorrect)) {
    ctx.addIssue({
      code: 'custom',
      path: ['questions_correct'],
      message: 'Informe um número inteiro válido.',
    })
  }
  if (
    !Number.isNaN(qTotal) &&
    !Number.isNaN(qCorrect) &&
    ((qTotal === null) !== (qCorrect === null))
  ) {
    ctx.addIssue({
      code: 'custom',
      path: qTotal === null ? ['questions_total'] : ['questions_correct'],
      message: 'Preencha o total de questões e a quantidade de corretas.',
    })
  }
  if (
    typeof qTotal === 'number' &&
    typeof qCorrect === 'number' &&
    qCorrect > qTotal
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['questions_correct'],
      message: 'Questões corretas não pode ser maior que o total resolvido.',
    })
  }
}

export const finalizeSessionSchema = sessionMetricsBaseSchema
  .extend({
    book_id: z.string(),
    complete_activity: z.boolean(),
  })
  .superRefine(validateSessionMetrics)

export type FinalizeSessionFormValues = z.infer<typeof finalizeSessionSchema>

export const editSessionSchema = sessionMetricsBaseSchema
  .extend({
    goal_id: z.string(),
    course_id: z.string(),
    activity_id: z.string(),
    book_id: z.string(),
  })
  .superRefine(validateSessionMetrics)

export type EditSessionFormValues = z.infer<typeof editSessionSchema>

export function extractParsedMetrics(values: z.infer<typeof sessionMetricsBaseSchema>) {
  const durationMinutes =
    parseNonNegIntOrZero(values.duration_hours) * 60 +
    parseNonNegIntOrZero(values.duration_minutes)

  const pagesRead = parseOptionalNonNegInt(values.pages_read)

  const hasVideo =
    values.video_hours.trim() !== '' || values.video_minutes.trim() !== ''
  const videoMinutes = hasVideo
    ? parseNonNegIntOrZero(values.video_hours) * 60 +
      parseNonNegIntOrZero(values.video_minutes)
    : null

  const questionsTotal = parseOptionalNonNegInt(values.questions_total)
  const questionsCorrect = parseOptionalNonNegInt(values.questions_correct)

  return {
    duration_minutes: durationMinutes,
    content_topic: values.content_topic.trim() || null,
    pages_read: typeof pagesRead === 'number' ? pagesRead : null,
    video_minutes: videoMinutes,
    questions_total: typeof questionsTotal === 'number' ? questionsTotal : null,
    questions_correct: typeof questionsCorrect === 'number' ? questionsCorrect : null,
    is_review: values.is_review,
    notes: values.notes.trim() || null,
  }
}
