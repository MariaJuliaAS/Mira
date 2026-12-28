import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { updateStudyGoals } from '../api'
import { type StudyGoalsFormValues, studyGoalsSchema } from '../schemas'
import type { StudyGoalsSectionProps } from '../types'
import { hasStudyGoalsChanged } from '../utils'

type FeedbackState =
  | { type: 'success'; message: string }
  | { type: 'info'; message: string }
  | { type: 'error'; message: string }
  | null

const DEFAULT_GOALS: StudyGoalsFormValues = {
  weeklyHoursGoal: 10,
  weeklyDaysGoal: 5,
  dailyHoursGoal: 2,
}

export function StudyGoalsSection({
  initialGoals,
  isLoading,
  onGoalsUpdated,
}: StudyGoalsSectionProps) {
  const [feedback, setFeedback] = useState<FeedbackState>(null)

  const formValues = useMemo<StudyGoalsFormValues>(() => {
    if (!initialGoals) return DEFAULT_GOALS
    return {
      weeklyHoursGoal: initialGoals.weeklyHoursGoal,
      weeklyDaysGoal: initialGoals.weeklyDaysGoal,
      dailyHoursGoal: initialGoals.dailyHoursGoal,
    }
  }, [initialGoals])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudyGoalsFormValues>({
    resolver: zodResolver(studyGoalsSchema),
    values: formValues,
    resetOptions: {
      keepDirtyValues: true,
    },
  })

  async function onSubmit(values: StudyGoalsFormValues) {
    setFeedback(null)

    if (!hasStudyGoalsChanged(initialGoals, values)) {
      setFeedback({
        type: 'info',
        message: 'Suas metas já estão com esses valores. Nenhuma alteração foi salva.',
      })
      return
    }

    try {
      const saved = await updateStudyGoals({
        weeklyHoursGoal: values.weeklyHoursGoal,
        weeklyDaysGoal: values.weeklyDaysGoal,
        dailyHoursGoal: values.dailyHoursGoal,
      })
      reset({
        weeklyHoursGoal: saved.weeklyHoursGoal,
        weeklyDaysGoal: saved.weeklyDaysGoal,
        dailyHoursGoal: saved.dailyHoursGoal,
      })
      await onGoalsUpdated()
      setFeedback({
        type: 'success',
        message: 'Metas de estudo atualizadas com sucesso.',
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Não foi possível salvar suas metas de estudo.',
      })
    }
  }

  const inputBaseClass =
    'min-h-[44px] w-full rounded-[12px] border bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition-colors placeholder:text-ink-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-disabled'

  return (
    <section
      aria-labelledby="study-goals-heading"
      className="border-b border-line pb-9"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] lg:gap-12">
        <div>
          <h2
            id="study-goals-heading"
            className="font-heading text-[24px] leading-[30px] font-extrabold tracking-[-0.03em] text-ink"
          >
            Metas de estudo
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            Usadas no Dashboard e no cálculo da sua consistência semanal.
          </p>
        </div>

        <div className="min-w-0">
          {isLoading && !initialGoals ? (
            <div
              aria-busy="true"
              aria-label="Carregando metas de estudo"
              className="space-y-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="h-[74px] animate-pulse rounded-[12px] bg-sand-100" />
                <div className="h-[74px] animate-pulse rounded-[12px] bg-sand-100" />
                <div className="h-[74px] animate-pulse rounded-[12px] bg-sand-100" />
              </div>
              <div className="h-11 w-40 animate-pulse rounded-full bg-sand-100" />
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="weeklyHoursGoal"
                    className="block text-sm font-semibold text-ink"
                  >
                    Meta semanal de horas
                  </label>
                  <input
                    id="weeklyHoursGoal"
                    type="number"
                    step="0.5"
                    inputMode="decimal"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.weeklyHoursGoal)}
                    aria-describedby={
                      errors.weeklyHoursGoal
                        ? 'weeklyHoursGoal-error'
                        : 'weeklyHoursGoal-hint'
                    }
                    className={`${inputBaseClass} ${
                      errors.weeklyHoursGoal
                        ? 'border-danger focus-visible:border-danger'
                        : 'border-border hover:border-border-strong focus-visible:border-border-strong'
                    }`}
                    {...register('weeklyHoursGoal', {
                      valueAsNumber: true,
                      onChange: () => {
                        if (feedback) setFeedback(null)
                      },
                    })}
                  />
                  {errors.weeklyHoursGoal ? (
                    <p
                      id="weeklyHoursGoal-error"
                      role="alert"
                      className="text-xs font-medium text-danger"
                    >
                      {errors.weeklyHoursGoal.message}
                    </p>
                  ) : (
                    <p
                      id="weeklyHoursGoal-hint"
                      className="text-xs text-ink-subtle"
                    >
                      horas / semana
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="weeklyDaysGoal"
                    className="block text-sm font-semibold text-ink"
                  >
                    Meta semanal de dias
                  </label>
                  <input
                    id="weeklyDaysGoal"
                    type="number"
                    step="1"
                    inputMode="numeric"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.weeklyDaysGoal)}
                    aria-describedby={
                      errors.weeklyDaysGoal
                        ? 'weeklyDaysGoal-error'
                        : 'weeklyDaysGoal-hint'
                    }
                    className={`${inputBaseClass} ${
                      errors.weeklyDaysGoal
                        ? 'border-danger focus-visible:border-danger'
                        : 'border-border hover:border-border-strong focus-visible:border-border-strong'
                    }`}
                    {...register('weeklyDaysGoal', {
                      valueAsNumber: true,
                      onChange: () => {
                        if (feedback) setFeedback(null)
                      },
                    })}
                  />
                  {errors.weeklyDaysGoal ? (
                    <p
                      id="weeklyDaysGoal-error"
                      role="alert"
                      className="text-xs font-medium text-danger"
                    >
                      {errors.weeklyDaysGoal.message}
                    </p>
                  ) : (
                    <p
                      id="weeklyDaysGoal-hint"
                      className="text-xs text-ink-subtle"
                    >
                      dias / semana
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="dailyHoursGoal"
                    className="block text-sm font-semibold text-ink"
                  >
                    Meta diária de horas
                  </label>
                  <input
                    id="dailyHoursGoal"
                    type="number"
                    step="0.5"
                    inputMode="decimal"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.dailyHoursGoal)}
                    aria-describedby={
                      errors.dailyHoursGoal
                        ? 'dailyHoursGoal-error'
                        : 'dailyHoursGoal-hint'
                    }
                    className={`${inputBaseClass} ${
                      errors.dailyHoursGoal
                        ? 'border-danger focus-visible:border-danger'
                        : 'border-border hover:border-border-strong focus-visible:border-border-strong'
                    }`}
                    {...register('dailyHoursGoal', {
                      valueAsNumber: true,
                      onChange: () => {
                        if (feedback) setFeedback(null)
                      },
                    })}
                  />
                  {errors.dailyHoursGoal ? (
                    <p
                      id="dailyHoursGoal-error"
                      role="alert"
                      className="text-xs font-medium text-danger"
                    >
                      {errors.dailyHoursGoal.message}
                    </p>
                  ) : (
                    <p
                      id="dailyHoursGoal-hint"
                      className="text-xs text-ink-subtle"
                    >
                      horas / dia
                    </p>
                  )}
                </div>
              </div>

              {feedback && (
                <div
                  role={feedback.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2.5 rounded-[14px] px-4 py-3 text-sm font-medium ${
                    feedback.type === 'success'
                      ? 'bg-success-bg text-success-text'
                      : feedback.type === 'info'
                        ? 'bg-butter-100 text-butter-text'
                        : 'bg-danger-bg text-danger'
                  }`}
                >
                  {feedback.type === 'success' && (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  {feedback.type === 'info' && (
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  {feedback.type === 'error' && (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-start pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-butter-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{isSubmitting ? 'Salvando...' : 'Salvar metas'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
