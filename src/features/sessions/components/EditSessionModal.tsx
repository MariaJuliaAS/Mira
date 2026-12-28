import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ChevronDown, X } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Modal } from '@/components/ui/modal'
import { updateStudySession } from '../api'
import {
  editSessionSchema,
  extractParsedMetrics,
  type EditSessionFormValues,
} from '../schemas'
import type { SessionEntityLookup, StudySession } from '../types'
import {
  computeAccuracyPercent,
  formatDurationHoursAndMinutesParts,
} from '../utils'

interface EditSessionModalProps {
  open: boolean
  session: StudySession
  lookup: SessionEntityLookup
  onClose: () => void
  onUpdated: (updated: StudySession) => void
}

const inputClass =
  'h-11 w-full rounded-[12px] border border-border bg-white px-3.5 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-ink-subtle focus:border-foreground'

const selectClass =
  'h-11 w-full appearance-none rounded-[12px] border border-border bg-white pr-9 pl-3.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-foreground'

function buildDefaultValues(session: StudySession): EditSessionFormValues {
  const dur = formatDurationHoursAndMinutesParts(session.duration_minutes ?? 1)
  const vid =
    session.video_minutes != null
      ? formatDurationHoursAndMinutesParts(session.video_minutes)
      : null

  return {
    content_topic: session.content_topic ?? '',
    duration_hours: String(dur.hours),
    duration_minutes: String(dur.minutes),
    pages_read: session.pages_read != null ? String(session.pages_read) : '',
    video_hours: vid ? String(vid.hours) : '',
    video_minutes: vid ? String(vid.minutes) : '',
    questions_total:
      session.questions_total != null ? String(session.questions_total) : '',
    questions_correct:
      session.questions_correct != null ? String(session.questions_correct) : '',
    is_review: session.is_review,
    notes: session.notes ?? '',
    goal_id: session.goal_id ?? '',
    course_id: session.course_id ?? '',
    activity_id: session.activity_id ?? '',
    book_id: session.book_id ?? '',
  }
}

export function EditSessionModal({
  open,
  session,
  lookup,
  onClose,
  onUpdated,
}: EditSessionModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditSessionFormValues>({
    resolver: zodResolver(editSessionSchema),
    defaultValues: buildDefaultValues(session),
  })

  useEffect(() => {
    if (open) {
      reset(buildDefaultValues(session))
    }
  }, [open, session, reset])

  const handleClose = () => {
    setSubmitError(null)
    onClose()
  }

  const watchedGoalId = useWatch({ control, name: 'goal_id' })
  const watchedQTotal = useWatch({ control, name: 'questions_total' })
  const watchedQCorrect = useWatch({ control, name: 'questions_correct' })

  const goalOptions = useMemo(
    () =>
      lookup.goalsList.filter(
        (g) => g.deleted_at === null || g.id === session.goal_id,
      ),
    [lookup.goalsList, session.goal_id],
  )

  const courseOptions = useMemo(() => {
    const base = lookup.coursesList.filter(
      (c) => c.deleted_at === null || c.id === session.course_id,
    )
    if (!watchedGoalId) return base
    return base.filter(
      (c) => c.goal_id === watchedGoalId || c.id === session.course_id,
    )
  }, [lookup.coursesList, session.course_id, watchedGoalId])

  const activityOptions = useMemo(
    () =>
      lookup.activitiesList.filter(
        (a) => a.deleted_at === null || a.id === session.activity_id,
      ),
    [lookup.activitiesList, session.activity_id],
  )

  const bookOptions = useMemo(() => {
    const statusOrder: Record<string, number> = {
      reading: 0,
      want_to_read: 1,
      finished: 2,
    }
    return lookup.booksList
      .filter((b) => b.deleted_at === null || b.id === session.book_id)
      .sort((a, b) => (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3))
  }, [lookup.booksList, session.book_id])

  const parsedQTotal = /^\d+$/.test(watchedQTotal.trim())
    ? Number(watchedQTotal.trim())
    : null
  const parsedQCorrect = /^\d+$/.test(watchedQCorrect.trim())
    ? Number(watchedQCorrect.trim())
    : null
  const showPreview =
    parsedQTotal !== null &&
    parsedQCorrect !== null &&
    parsedQTotal > 0 &&
    parsedQCorrect <= parsedQTotal
  const accuracy = showPreview
    ? (computeAccuracyPercent(parsedQTotal, parsedQCorrect) ?? 0)
    : 0

  const onSubmit = async (values: EditSessionFormValues) => {
    setSubmitError(null)
    try {
      const metrics = extractParsedMetrics(values)
      const updated = await updateStudySession(session.id, {
        ...metrics,
        goal_id: values.goal_id || null,
        course_id: values.course_id || null,
        activity_id: values.activity_id || null,
        book_id: values.book_id || null,
      })
      onUpdated(updated)
      onClose()
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar as alterações da sessão.',
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      ariaLabelledBy="edit-session-title"
      className="max-w-[660px] p-7 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="edit-session-title"
            className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
          >
            Editar sessão
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Ajuste tempo, conteúdo, métricas ou vínculos. Os indicadores da semana serão
            recalculados automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar modal"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground"
        >
          <X className="size-5" />
        </button>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        className="mt-6 space-y-5"
      >
        <div>
          <label
            htmlFor="edit-content-topic"
            className="mb-1.5 block text-xs font-medium text-ink-muted"
          >
            Assunto, capítulo ou tópico
          </label>
          <input
            id="edit-content-topic"
            type="text"
            placeholder="Ex.: Integrais definidas · exercícios 1 a 12"
            {...register('content_topic')}
            className={inputClass}
          />
          {errors.content_topic && (
            <p className="mt-1 text-xs font-medium text-danger">
              {errors.content_topic.message}
            </p>
          )}
        </div>

        {/* Tempo estudado */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-ink-muted">
              Tempo estudado
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Horas estudadas"
                  {...register('duration_hours')}
                  className={`${inputClass} pr-8`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-subtle">
                  h
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Minutos estudados"
                  {...register('duration_minutes')}
                  className={`${inputClass} pr-10`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-subtle">
                  min
                </span>
              </div>
            </div>
            {(errors.duration_hours || errors.duration_minutes) && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.duration_hours?.message || errors.duration_minutes?.message}
              </p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-ink-muted">
              Vídeos assistidos · opcional
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  aria-label="Horas de vídeo"
                  {...register('video_hours')}
                  className={`${inputClass} pr-8`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-subtle">
                  h
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  aria-label="Minutos de vídeo"
                  {...register('video_minutes')}
                  className={`${inputClass} pr-10`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-subtle">
                  min
                </span>
              </div>
            </div>
            {(errors.video_hours || errors.video_minutes) && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.video_hours?.message || errors.video_minutes?.message}
              </p>
            )}
          </div>
        </div>

        {/* Páginas e Questões */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="edit-pages-read"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Páginas lidas
            </label>
            <input
              id="edit-pages-read"
              type="text"
              inputMode="numeric"
              placeholder="0"
              {...register('pages_read')}
              className={inputClass}
            />
            {errors.pages_read && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.pages_read.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-q-total"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Questões resolvidas
            </label>
            <input
              id="edit-q-total"
              type="text"
              inputMode="numeric"
              placeholder="0"
              {...register('questions_total')}
              className={inputClass}
            />
            {errors.questions_total && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.questions_total.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-q-correct"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Questões corretas
            </label>
            <input
              id="edit-q-correct"
              type="text"
              inputMode="numeric"
              placeholder="0"
              {...register('questions_correct')}
              className={inputClass}
            />
            {errors.questions_correct && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.questions_correct.message}
              </p>
            )}
          </div>
        </div>

        {showPreview && (
          <p className="text-xs font-medium text-ink-muted">
            Incorretas: <strong className="text-danger">{parsedQTotal - parsedQCorrect}</strong>{' '}
            · Aproveitamento: <strong className="text-foreground">{accuracy}%</strong>
          </p>
        )}

        {/* Vínculos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="edit-goal-id"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Objetivo
            </label>
            <div className="relative">
              <select
                id="edit-goal-id"
                {...register('goal_id', {
                  onChange: (e) => {
                    const nextGoal = e.target.value
                    const currentCourse = lookup.coursesById.get(
                      session.course_id ?? '',
                    )
                    if (nextGoal && currentCourse?.goal_id && currentCourse.goal_id !== nextGoal) {
                      setValue('course_id', '')
                    }
                  },
                })}
                className={selectClass}
              >
                <option value="">Nenhum</option>
                {goalOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                    {g.deleted_at ? ' (excluído)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-course-id"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Curso
            </label>
            <div className="relative">
              <select
                id="edit-course-id"
                {...register('course_id', {
                  onChange: (e) => {
                    const nextCourse = lookup.coursesById.get(e.target.value)
                    if (nextCourse?.goal_id && !watchedGoalId) {
                      setValue('goal_id', nextCourse.goal_id)
                    }
                  },
                })}
                className={selectClass}
              >
                <option value="">Nenhum</option>
                {courseOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                    {c.deleted_at ? ' (excluído)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-activity-id"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Atividade
            </label>
            <div className="relative">
              <select
                id="edit-activity-id"
                {...register('activity_id')}
                className={selectClass}
              >
                <option value="">Nenhuma</option>
                {activityOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                    {a.deleted_at ? ' (excluída)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-book-id"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Livro
            </label>
            <div className="relative">
              <select
                id="edit-book-id"
                {...register('book_id')}
                className={selectClass}
              >
                <option value="">Nenhum</option>
                {bookOptions.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                    {b.status === 'reading' ? ' · Lendo' : ''}
                    {b.status === 'want_to_read' ? ' · Quero ler' : ''}
                    {b.deleted_at ? ' (removido)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            {...register('is_review')}
            className="size-4 rounded border-border accent-foreground"
          />
          <span className="text-sm font-semibold text-foreground">
            Esta sessão foi uma revisão
          </span>
        </label>

        <div>
          <label
            htmlFor="edit-notes"
            className="mb-1.5 block text-xs font-medium text-ink-muted"
          >
            Observações
          </label>
          <textarea
            id="edit-notes"
            rows={3}
            {...register('notes')}
            placeholder="Anotações sobre a sessão..."
            className="w-full rounded-[12px] border border-border bg-white p-3.5 text-sm leading-5 text-foreground outline-none transition-colors placeholder:text-ink-subtle focus:border-foreground"
          />
          {errors.notes && (
            <p className="mt-1 text-xs font-medium text-danger">
              {errors.notes.message}
            </p>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-[12px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
          >
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-bold text-foreground transition-colors hover:bg-sand-100/60 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
          >
            <Check className="size-4 stroke-[2.4]" />
            {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
