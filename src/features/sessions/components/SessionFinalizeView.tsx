import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ChevronDown, Minus, Plus } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { MiraLogo } from '@/components/MiraLogo'
import { updateCourseCompletedLessons } from '@/features/courses/api'
import { ACTIVITY_TYPE_LABELS } from '@/features/planning/utils'
import { completeStudySession } from '../api'
import {
  extractParsedMetrics,
  finalizeSessionSchema,
  type FinalizeSessionFormValues,
} from '../schemas'
import type { SessionEntityLookup, StudySession } from '../types'
import {
  computeAccuracyPercent,
  formatClockHms,
  formatDurationHoursAndMinutesParts,
  formatDurationZeroPaddedHours,
  formatLongDatePt,
  formatTimeInTimezone,
} from '../utils'
import { DiscardSessionModal } from './DiscardSessionModal'

interface SessionFinalizeViewProps {
  session: StudySession
  trackedSeconds: number
  endedAtIso: string
  timezone?: string | null
  lookup: SessionEntityLookup
  onSaved: (saved: StudySession) => void
  onDiscarded: () => void
}

const inputBaseClass =
  'h-12 w-full rounded-[14px] border border-border bg-white px-4 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-ink-subtle focus:border-foreground'

interface FinalizeDraft {
  values: Partial<FinalizeSessionFormValues>
  lessonsToAdd: number
}

function getFinalizeDraftKey(sessionId: string): string {
  return `mira:session-finalize-draft:${sessionId}`
}

function readFinalizeDraft(sessionId: string): FinalizeDraft | null {
  try {
    const raw = window.sessionStorage.getItem(getFinalizeDraftKey(sessionId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<FinalizeDraft>
    return {
      values: parsed.values ?? {},
      lessonsToAdd:
        typeof parsed.lessonsToAdd === 'number' ? parsed.lessonsToAdd : 0,
    }
  } catch {
    return null
  }
}

function saveFinalizeDraft(sessionId: string, draft: FinalizeDraft): void {
  try {
    window.sessionStorage.setItem(
      getFinalizeDraftKey(sessionId),
      JSON.stringify(draft),
    )
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function clearFinalizeDraft(sessionId: string): void {
  try {
    window.sessionStorage.removeItem(getFinalizeDraftKey(sessionId))
  } catch {
    // Ignore storage errors
  }
}

export function SessionFinalizeView({
  session,
  trackedSeconds,
  endedAtIso,
  timezone,
  lookup,
  onSaved,
  onDiscarded,
}: SessionFinalizeViewProps) {
  const initialMinutes = Math.floor(trackedSeconds / 60)
  const initialParts = formatDurationHoursAndMinutesParts(initialMinutes)
  const savedDraft = useMemo(() => readFinalizeDraft(session.id), [session.id])

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [lessonsToAdd, setLessonsToAdd] = useState(savedDraft?.lessonsToAdd ?? 0)

  const linkedGoal = session.goal_id ? lookup.goalsById.get(session.goal_id) : undefined
  const linkedCourse = session.course_id
    ? lookup.coursesById.get(session.course_id)
    : undefined
  const linkedActivity = session.activity_id
    ? lookup.activitiesById.get(session.activity_id)
    : undefined

  const canUpdateCourseLessons = Boolean(linkedCourse && linkedCourse.deleted_at === null)
  const maxAddableLessons =
    linkedCourse && linkedCourse.total_lessons != null
      ? Math.max(0, linkedCourse.total_lessons - linkedCourse.completed_lessons)
      : 999

  const canCompleteActivity =
    Boolean(linkedActivity) &&
    linkedActivity?.deleted_at === null &&
    (linkedActivity?.status === 'planned' || linkedActivity?.status === 'in_progress')

  const {
    register,
    handleSubmit,
    control,
    watch,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FinalizeSessionFormValues>({
    resolver: zodResolver(finalizeSessionSchema),
    defaultValues: {
      book_id: savedDraft?.values.book_id ?? session.book_id ?? '',
      content_topic: savedDraft?.values.content_topic ?? session.content_topic ?? '',
      duration_hours:
        savedDraft?.values.duration_hours ?? String(initialParts.hours),
      duration_minutes:
        savedDraft?.values.duration_minutes ?? String(initialParts.minutes),
      pages_read: savedDraft?.values.pages_read ?? '',
      video_hours: savedDraft?.values.video_hours ?? '',
      video_minutes: savedDraft?.values.video_minutes ?? '',
      questions_total: savedDraft?.values.questions_total ?? '',
      questions_correct: savedDraft?.values.questions_correct ?? '',
      is_review:
        savedDraft?.values.is_review ??
        linkedActivity?.activity_type === 'review',
      notes: savedDraft?.values.notes ?? '',
      complete_activity: savedDraft?.values.complete_activity ?? false,
    },
  })

  useEffect(() => {
    saveFinalizeDraft(session.id, {
      values: getValues(),
      lessonsToAdd,
    })
    const subscription = watch((values) => {
      saveFinalizeDraft(session.id, {
        values,
        lessonsToAdd,
      })
    })
    return () => subscription.unsubscribe()
  }, [session.id, watch, getValues, lessonsToAdd])

  const watchedDurH = useWatch({ control, name: 'duration_hours' })
  const watchedDurM = useWatch({ control, name: 'duration_minutes' })
  const watchedQTotal = useWatch({ control, name: 'questions_total' })
  const watchedQCorrect = useWatch({ control, name: 'questions_correct' })

  const parsedDurH = /^\d+$/.test(watchedDurH.trim()) ? Number(watchedDurH.trim()) : 0
  const parsedDurM = /^\d+$/.test(watchedDurM.trim()) ? Number(watchedDurM.trim()) : 0
  const previewDurationMinutes = parsedDurH * 60 + parsedDurM

  const parsedQTotal = /^\d+$/.test(watchedQTotal.trim())
    ? Number(watchedQTotal.trim())
    : null
  const parsedQCorrect = /^\d+$/.test(watchedQCorrect.trim())
    ? Number(watchedQCorrect.trim())
    : null
  const showQuestionsSummary =
    parsedQTotal !== null &&
    parsedQCorrect !== null &&
    parsedQTotal > 0 &&
    parsedQCorrect <= parsedQTotal
  const incorrectCount = showQuestionsSummary ? parsedQTotal - parsedQCorrect : 0
  const accuracyPercent = showQuestionsSummary
    ? (computeAccuracyPercent(parsedQTotal, parsedQCorrect) ?? 0)
    : 0

  const startTimeLabel = formatTimeInTimezone(session.started_at, timezone)
  const endTimeLabel = formatTimeInTimezone(endedAtIso, timezone)
  const longDateLabel = formatLongDatePt(session.session_date)

  const availableBooks = useMemo(() => {
    const statusOrder: Record<string, number> = {
      reading: 0,
      want_to_read: 1,
      finished: 2,
    }
    return lookup.booksList
      .filter((b) => b.deleted_at === null || b.id === session.book_id)
      .sort((a, b) => (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3))
  }, [lookup.booksList, session.book_id])

  const onSubmit = async (values: FinalizeSessionFormValues) => {
    setSubmitError(null)
    try {
      const metrics = extractParsedMetrics(values)
      const saved = await completeStudySession({
        session_id: session.id,
        book_id: values.book_id || null,
        ...metrics,
        complete_activity: canCompleteActivity ? values.complete_activity : false,
      })
      if (canUpdateCourseLessons && linkedCourse && lessonsToAdd > 0) {
        try {
          await updateCourseCompletedLessons(
            linkedCourse.id,
            linkedCourse.completed_lessons + lessonsToAdd,
          )
        } catch {
          // A sessão já foi salva; eventual falha na atualização do curso não impede seguir
        }
      }
      clearFinalizeDraft(session.id)
      onSaved(saved)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível salvar a sessão.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <MiraLogo />
        <span className="inline-flex h-8 items-center gap-2 rounded-full bg-sand-100 px-3.5 text-xs font-medium text-ink-muted">
          <span className="size-1.5 rounded-full bg-ink-disabled" />
          Sessão finalizada · ainda não salva
        </span>
      </header>

      <main className="mx-auto max-w-[1040px] px-6 pt-4 pb-16 sm:px-10">
        <div className="flex items-start gap-4">
          <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-foreground">
            <Check className="size-5 stroke-[2.4]" />
          </span>
          <div>
            <h1 className="font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[38px] sm:leading-[42px]">
              Muito bem! Mais uma sessão concluída!
            </h1>
            <p className="mt-1.5 text-[15px] leading-[22px] text-ink-muted">
              Registre o que você estudou. Preencha só o que fizer sentido para esta sessão.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="mt-9 grid grid-cols-1 items-start gap-8 lg:grid-cols-[310px_1fr] lg:gap-10"
        >
          {/* Coluna esquerda: Resumo da sessão */}
          <aside className="rounded-[24px] bg-butter-100 p-6">
            <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
              Resumo da sessão
            </h2>

            <div className="mt-4">
              <p className="text-[11px] leading-4 font-bold tracking-[0.06em] text-ink-muted uppercase">
                TEMPO ESTUDADO
              </p>
              <p className="mt-1 font-heading text-[40px] leading-none font-extrabold tracking-[-0.03em] text-foreground">
                {formatDurationZeroPaddedHours(previewDurationMinutes)}
                <span className="ml-1 font-sans text-base font-medium text-ink-muted">
                  min
                </span>
              </p>
              <p className="mt-2 text-xs leading-4 text-ink-muted">
                Calculado pelo cronômetro: {formatClockHms(trackedSeconds)} · pausas
                descontadas
              </p>
            </div>

            <div className="mt-5 border-t border-line pt-5">
              <p className="text-xs font-semibold text-foreground">
                Corrigir tempo antes de salvar
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Horas estudadas"
                    {...register('duration_hours')}
                    className="h-11 w-full rounded-[12px] border border-border bg-white pr-8 pl-3.5 text-sm font-semibold text-foreground outline-none focus:border-foreground"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-muted">
                    h
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Minutos estudados"
                    {...register('duration_minutes')}
                    className="h-11 w-full rounded-[12px] border border-border bg-white pr-10 pl-3.5 text-sm font-semibold text-foreground outline-none focus:border-foreground"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-muted">
                    min
                  </span>
                </div>
              </div>
              {(errors.duration_hours || errors.duration_minutes) && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
                  {errors.duration_hours?.message || errors.duration_minutes?.message}
                </p>
              )}
              {trackedSeconds < 60 && previewDurationMinutes < 1 && (
                <p className="mt-1.5 text-xs text-butter-text">
                  O cronômetro registrou menos de 1 minuto. Ajuste o tempo acima para salvar
                  ou descarte a sessão.
                </p>
              )}
            </div>

            <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
              <div>
                <dt className="text-xs text-ink-muted">Data</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{longDateLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Início e término</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {startTimeLabel} → {endTimeLabel}
                </dd>
              </div>
              {linkedGoal && (
                <div>
                  <dt className="text-xs text-ink-muted">Objetivo</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {linkedGoal.title}
                  </dd>
                </div>
              )}
              {linkedCourse && (
                <div>
                  <dt className="text-xs text-ink-muted">Curso</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {linkedCourse.title}
                  </dd>
                </div>
              )}
              {linkedActivity && (
                <div>
                  <dt className="text-xs text-ink-muted">Atividade</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {linkedActivity.title}
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          {/* Coluna direita: Formulário em 4 blocos */}
          <div className="space-y-8">
            {/* Bloco 1: Conteúdo estudado */}
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-foreground">
                  1
                </span>
                <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
                  Conteúdo estudado
                </h2>
              </div>

              <div>
                <label
                  htmlFor="finalize-content-topic"
                  className="mb-1.5 block text-xs font-medium text-ink-muted"
                >
                  Assunto, capítulo ou tópico
                </label>
                <input
                  id="finalize-content-topic"
                  type="text"
                  placeholder="Ex.: Integrais definidas · exercícios 1 a 12"
                  {...register('content_topic')}
                  className={inputBaseClass}
                />
                {errors.content_topic && (
                  <p role="alert" className="mt-1 text-xs font-medium text-danger">
                    {errors.content_topic.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="finalize-book-id"
                  className="mb-1.5 block text-xs font-medium text-ink-muted"
                >
                  Livro vinculado · opcional
                </label>
                <div className="relative">
                  <select
                    id="finalize-book-id"
                    {...register('book_id')}
                    className={`${inputBaseClass} appearance-none pr-10`}
                  >
                    <option value="">Nenhum livro</option>
                    {availableBooks.map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.title}
                        {book.status === 'reading' ? ' · Lendo' : ''}
                        {book.status === 'want_to_read' ? ' · Quero ler' : ''}
                        {book.deleted_at ? ' (removido)' : ''}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="finalize-pages-read"
                    className="mb-1.5 block text-xs font-medium text-ink-muted"
                  >
                    Páginas lidas · opcional
                  </label>
                  <div className="relative">
                    <input
                      id="finalize-pages-read"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      {...register('pages_read')}
                      className={`${inputBaseClass} pr-20`}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-ink-subtle">
                      páginas
                    </span>
                  </div>
                  {errors.pages_read && (
                    <p role="alert" className="mt-1 text-xs font-medium text-danger">
                      {errors.pages_read.message}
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
                        aria-label="Horas de vídeo assistido"
                        {...register('video_hours')}
                        className={`${inputBaseClass} pr-8`}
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
                        aria-label="Minutos de vídeo assistido"
                        {...register('video_minutes')}
                        className={`${inputBaseClass} pr-10`}
                      />
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-subtle">
                        min
                      </span>
                    </div>
                  </div>
                  {(errors.video_hours || errors.video_minutes) && (
                    <p role="alert" className="mt-1 text-xs font-medium text-danger">
                      {errors.video_hours?.message || errors.video_minutes?.message}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-xs text-ink-subtle">
                O tempo de vídeos já está dentro dos{' '}
                {formatDurationZeroPaddedHours(previewDurationMinutes)}min da sessão. Os
                valores não são somados.
              </p>

              {canUpdateCourseLessons && linkedCourse && (
                <div className="flex flex-col justify-between gap-4 rounded-[18px] bg-butter-100/80 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold tracking-[0.06em] text-butter-text uppercase">
                      ANDAMENTO DAS AULAS · OPCIONAL
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                      {linkedCourse.title}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {linkedCourse.total_lessons != null ? (
                        <>
                          {linkedCourse.completed_lessons} de {linkedCourse.total_lessons}{' '}
                          aulas concluídas
                          {lessonsToAdd > 0 && (
                            <strong className="ml-1.5 font-semibold text-foreground">
                              → {linkedCourse.completed_lessons + lessonsToAdd} de{' '}
                              {linkedCourse.total_lessons}
                            </strong>
                          )}
                        </>
                      ) : (
                        <>
                          {linkedCourse.completed_lessons}{' '}
                          {linkedCourse.completed_lessons === 1
                            ? 'aula concluída'
                            : 'aulas concluídas'}
                          {lessonsToAdd > 0 && (
                            <strong className="ml-1.5 font-semibold text-foreground">
                              → {linkedCourse.completed_lessons + lessonsToAdd}
                            </strong>
                          )}
                        </>
                      )}
                    </p>
                  </div>

                  {maxAddableLessons === 0 ? (
                    <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-success-bg px-3 text-xs font-semibold text-success-text">
                      Todas as aulas concluídas
                    </span>
                  ) : (
                    <div className="flex shrink-0 items-center gap-2">
                      {lessonsToAdd > 0 && (
                        <span className="mr-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-foreground ring-1 ring-border">
                          +{lessonsToAdd}
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label="Diminuir 1 aula concluída nesta sessão"
                        disabled={lessonsToAdd === 0}
                        onClick={() => setLessonsToAdd((prev) => Math.max(0, prev - 1))}
                        className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="size-4 stroke-[2.2]" />
                      </button>
                      <button
                        type="button"
                        disabled={lessonsToAdd >= maxAddableLessons}
                        onClick={() =>
                          setLessonsToAdd((prev) => Math.min(maxAddableLessons, prev + 1))
                        }
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="size-3.5 stroke-[2.4]" />
                        1 aula concluída
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Bloco 2: Desempenho em questões */}
            <section className="space-y-4 border-t border-line pt-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-foreground">
                    2
                  </span>
                  <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
                    Desempenho em questões
                  </h2>
                </div>
                <span className="text-xs text-ink-subtle">opcional</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="finalize-q-total"
                    className="mb-1.5 block text-xs font-medium text-ink-muted"
                  >
                    Total de questões resolvidas
                  </label>
                  <div className="relative">
                    <input
                      id="finalize-q-total"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      {...register('questions_total')}
                      className={`${inputBaseClass} pr-20`}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-ink-subtle">
                      questões
                    </span>
                  </div>
                  {errors.questions_total && (
                    <p role="alert" className="mt-1 text-xs font-medium text-danger">
                      {errors.questions_total.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="finalize-q-correct"
                    className="mb-1.5 block text-xs font-medium text-ink-muted"
                  >
                    Questões corretas
                  </label>
                  <div className="relative">
                    <input
                      id="finalize-q-correct"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      {...register('questions_correct')}
                      className={`${inputBaseClass} pr-20`}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-ink-subtle">
                      {parsedQTotal !== null ? `máx. ${parsedQTotal}` : 'corretas'}
                    </span>
                  </div>
                  {errors.questions_correct && (
                    <p role="alert" className="mt-1 text-xs font-medium text-danger">
                      {errors.questions_correct.message}
                    </p>
                  )}
                </div>
              </div>

              {showQuestionsSummary && (
                <div className="rounded-[16px] bg-butter-50 px-5 py-4 ring-1 ring-line">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold tracking-[0.06em] text-danger uppercase">
                        INCORRETAS
                      </p>
                      <p className="mt-0.5 font-heading text-2xl leading-none font-extrabold text-danger">
                        {incorrectCount}
                      </p>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-bold tracking-[0.06em] text-ink-muted uppercase">
                          APROVEITAMENTO
                        </span>
                        <span className="font-heading text-lg font-extrabold text-foreground">
                          {accuracyPercent}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-foreground/10">
                        <div
                          className="h-full rounded-full bg-butter-600 transition-all"
                          style={{ width: `${accuracyPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Bloco 3: Revisão (+ conclusão opcional da atividade) */}
            <section className="space-y-4 border-t border-line pt-7">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-foreground">
                  3
                </span>
                <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
                  Revisão
                </h2>
              </div>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  {...register('is_review')}
                  className="mt-0.5 size-4 rounded border-border accent-foreground"
                />
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    Esta sessão foi uma revisão
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    Fica registrado à parte do tipo de atividade
                    {linkedActivity
                      ? ` (aqui, ${ACTIVITY_TYPE_LABELS[linkedActivity.activity_type]})`
                      : ''}
                    , para você filtrar revisões depois.
                  </span>
                </span>
              </label>

              {canCompleteActivity && linkedActivity && (
                <label className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-line bg-cream px-4 py-3.5">
                  <input
                    type="checkbox"
                    {...register('complete_activity')}
                    className="mt-0.5 size-4 rounded border-border accent-success"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-foreground">
                      Marcar atividade “{linkedActivity.title}” como concluída
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      Deixe desmarcado se você ainda precisar de outra sessão para finalizá-la.
                    </span>
                  </span>
                </label>
              )}
            </section>

            {/* Bloco 4: Observações */}
            <section className="space-y-3 border-t border-line pt-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-foreground">
                    4
                  </span>
                  <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
                    Observações
                  </h2>
                </div>
                <span className="text-xs text-ink-subtle">opcional</span>
              </div>

              <textarea
                rows={4}
                placeholder="Anote pontos onde travou, insights ou o que retomar na próxima sessão..."
                {...register('notes')}
                className="w-full rounded-[14px] border border-border bg-white p-4 text-sm leading-[22px] text-foreground outline-none transition-colors placeholder:text-ink-subtle focus:border-foreground"
              />
              {errors.notes && (
                <p role="alert" className="text-xs font-medium text-danger">{errors.notes.message}</p>
              )}
            </section>

            {submitError && (
              <div
                role="alert"
                className="rounded-[14px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
              >
                {submitError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
              <button
                type="button"
                onClick={() => setDiscardOpen(true)}
                disabled={isSubmitting}
                className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-6 text-sm font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
              >
                Descartar sessão
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
              >
                <Check className="size-4 stroke-[2.4]" />
                {isSubmitting ? 'Salvando...' : 'Salvar sessão'}
              </button>
            </div>
          </div>
        </form>
      </main>

      <DiscardSessionModal
        open={discardOpen}
        sessionId={session.id}
        durationMinutes={previewDurationMinutes}
        onClose={() => setDiscardOpen(false)}
        onDiscarded={() => {
          clearFinalizeDraft(session.id)
          onDiscarded()
        }}
      />
    </div>
  )
}
