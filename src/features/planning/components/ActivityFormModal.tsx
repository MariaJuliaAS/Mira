import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, X } from 'lucide-react'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import type { Course } from '@/features/courses/types'
import type { Goal } from '@/features/goals/types'
import { createActivity, updateActivity } from '../api'
import { activityFormSchema, type ActivityFormValues } from '../schemas'
import type { Activity } from '../types'
import {
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_PRIORITY_OPTIONS,
  ACTIVITY_TYPE_OPTIONS,
  formatDurationPt,
  formatTimeShort,
  parseDurationToMinutes,
} from '../utils'

interface ActivityFormModalProps {
  open: boolean
  activity: Activity | null
  initialDate: string
  goals: Goal[]
  courses: Course[]
  onClose: () => void
  onSaved: (saved: Activity) => void
}

const inputClass =
  'h-12 rounded-[12px] border-border bg-white px-3.5 text-[15px] text-foreground placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive md:text-[15px]'

const selectClass =
  'h-12 w-full appearance-none rounded-[12px] border border-border bg-white pr-10 pl-3.5 text-[15px] text-foreground outline-none transition-colors focus:border-foreground focus:ring-[3px] focus:ring-foreground/18 disabled:cursor-not-allowed disabled:bg-sand-100/60 disabled:text-ink-muted'

export function ActivityFormModal({
  open,
  activity,
  initialDate,
  goals,
  courses,
  onClose,
  onSaved,
}: ActivityFormModalProps) {
  const isEditing = Boolean(activity)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema),
    defaultValues: {
      title: '',
      activityType: 'lesson',
      scheduledDate: initialDate,
      startTime: '',
      duration: '',
      goalId: '',
      courseId: '',
      priority: 'medium',
      description: '',
    },
  })

  useEffect(() => {
    if (!open) return
    if (activity) {
      reset({
        title: activity.title,
        activityType: activity.activity_type,
        scheduledDate: activity.scheduled_date,
        startTime: formatTimeShort(activity.start_time) ?? '',
        duration: formatDurationPt(activity.estimated_minutes) ?? '',
        goalId: activity.goal_id ?? '',
        courseId: activity.course_id ?? '',
        priority: activity.priority,
        description: activity.description ?? '',
      })
    } else {
      reset({
        title: '',
        activityType: 'lesson',
        scheduledDate: initialDate,
        startTime: '',
        duration: '',
        goalId: '',
        courseId: '',
        priority: 'medium',
        description: '',
      })
    }
  }, [open, activity, initialDate, reset])

  const selectedType = useWatch({ control, name: 'activityType' })
  const selectedPriority = useWatch({ control, name: 'priority' })
  const selectedCourseId = useWatch({ control, name: 'courseId' })
  const selectedGoalId = useWatch({ control, name: 'goalId' })

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? null,
    [courses, selectedCourseId],
  )

  const selectableGoals = useMemo(() => {
    return goals.filter((g) => {
      if (g.status === 'active' || g.status === 'paused') return true
      if (isEditing && activity?.goal_id === g.id) return true
      if (selectedCourse?.goal_id === g.id) return true
      return false
    })
  }, [goals, isEditing, activity?.goal_id, selectedCourse?.goal_id])

  const selectableCourses = useMemo(() => {
    if (!selectedGoalId) return courses
    return courses.filter(
      (c) => !c.goal_id || c.goal_id === selectedGoalId || c.id === selectedCourseId,
    )
  }, [courses, selectedGoalId, selectedCourseId])

  const lockedGoalId = selectedCourse?.goal_id ?? null

  const handleCourseChange = (nextCourseId: string) => {
    setValue('courseId', nextCourseId, { shouldDirty: true })
    if (!nextCourseId) return
    const course = courses.find((c) => c.id === nextCourseId)
    if (course?.goal_id) {
      setValue('goalId', course.goal_id, { shouldDirty: true })
    }
  }

  const handleGoalChange = (nextGoalId: string) => {
    setValue('goalId', nextGoalId, { shouldDirty: true })
    if (selectedCourse?.goal_id && selectedCourse.goal_id !== nextGoalId) {
      setValue('courseId', '', { shouldDirty: true })
    }
  }

  const handleClose = () => {
    setSubmitError(null)
    onClose()
  }

  const onSubmit = async (values: ActivityFormValues) => {
    setSubmitError(null)
    try {
      const estimatedMinutes = values.duration
        ? parseDurationToMinutes(values.duration)
        : null
      const payload = {
        title: values.title,
        activity_type: values.activityType,
        priority: values.priority,
        scheduled_date: values.scheduledDate,
        start_time: values.startTime || null,
        estimated_minutes: estimatedMinutes,
        goal_id: values.goalId || null,
        course_id: values.courseId || null,
        description: values.description || null,
      }

      const saved =
        isEditing && activity
          ? await updateActivity(activity.id, payload)
          : await createActivity(payload)

      onClose()
      onSaved(saved)
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a atividade.',
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      ariaLabelledBy="activity-form-modal-title"
      className="max-w-[660px] p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] leading-4 font-bold tracking-[0.08em] text-ink-muted uppercase">
            PLANEJAMENTO
          </p>
          <h2
            id="activity-form-modal-title"
            className="mt-1 font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
          >
            {isEditing ? 'Editar atividade' : 'Nova atividade'}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar modal"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-cream text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 flex flex-col gap-5"
      >
        {/* Nome da atividade */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="modal-activity-title" className="text-[13px] font-semibold">
            Nome da atividade
          </Label>
          <Input
            id="modal-activity-title"
            placeholder="Ex.: Resolver lista 4 de Cálculo II"
            aria-invalid={Boolean(errors.title)}
            className={inputClass}
            {...register('title')}
          />
          {errors.title && (
            <p role="alert" className="text-xs text-danger">{errors.title.message}</p>
          )}
        </div>

        {/* Tipo de atividade (7 chips) */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-foreground">
            Tipo de atividade
          </span>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_TYPE_OPTIONS.map((option) => {
              const isSelected = selectedType === option.value
              const colorGroup = ACTIVITY_COLOR_GROUP_MAP[option.colorGroup]
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setValue('activityType', option.value, { shouldDirty: true })
                  }
                  className={cn(
                    'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors',
                    isSelected
                      ? cn(
                          'border-foreground font-semibold text-foreground',
                          colorGroup.chipBgClass,
                        )
                      : 'border-border bg-white font-medium text-ink-muted hover:border-border-strong hover:text-foreground',
                  )}
                >
                  <span className={cn('size-2 rounded-full', colorGroup.dotClass)} />
                  {option.label}
                </button>
              )
            })}
          </div>
          {errors.activityType && (
            <p role="alert" className="text-xs text-danger">{errors.activityType.message}</p>
          )}
        </div>

        {/* Data, Início e Duração */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modal-activity-date" className="text-[13px] font-semibold">
              Data
            </Label>
            <Input
              id="modal-activity-date"
              type="date"
              aria-invalid={Boolean(errors.scheduledDate)}
              className={inputClass}
              {...register('scheduledDate')}
            />
            {errors.scheduledDate && (
              <p role="alert" className="text-xs text-danger">{errors.scheduledDate.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modal-activity-start" className="text-[13px] font-semibold">
              Início
            </Label>
            <Input
              id="modal-activity-start"
              type="time"
              aria-invalid={Boolean(errors.startTime)}
              className={inputClass}
              {...register('startTime')}
            />
            {errors.startTime && (
              <p role="alert" className="text-xs text-danger">{errors.startTime.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modal-activity-duration" className="text-[13px] font-semibold">
              Duração
            </Label>
            <Input
              id="modal-activity-duration"
              placeholder="Ex.: 1h 30"
              aria-invalid={Boolean(errors.duration)}
              className={inputClass}
              {...register('duration')}
            />
            {errors.duration && (
              <p role="alert" className="text-xs text-danger">{errors.duration.message}</p>
            )}
          </div>
        </div>

        {/* Objetivo e Curso */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modal-activity-goal" className="text-[13px] font-semibold">
              Objetivo
            </Label>
            <div className="relative">
              <select
                id="modal-activity-goal"
                value={selectedGoalId}
                disabled={Boolean(lockedGoalId)}
                onChange={(e) => handleGoalChange(e.target.value)}
                className={selectClass}
              >
                <option value="">Sem objetivo vinculado</option>
                {selectableGoals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-subtle"
              />
            </div>
            {lockedGoalId && (
              <p className="text-xs text-ink-muted">
                Definido automaticamente pelo curso selecionado.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modal-activity-course" className="text-[13px] font-semibold">
              Curso
            </Label>
            <div className="relative">
              <select
                id="modal-activity-course"
                value={selectedCourseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className={selectClass}
              >
                <option value="">Sem curso vinculado</option>
                {selectableCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.platform
                      ? `${course.title} · ${course.platform}`
                      : course.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-subtle"
              />
            </div>
          </div>
        </div>

        {/* Prioridade */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-foreground">
            Prioridade
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {ACTIVITY_PRIORITY_OPTIONS.map((option) => {
              const isSelected = selectedPriority === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setValue('priority', option.value, { shouldDirty: true })
                  }
                  className={cn(
                    'h-11 cursor-pointer rounded-[12px] border text-sm transition-colors',
                    isSelected
                      ? 'border-butter-700 bg-butter-100 font-bold text-foreground'
                      : 'border-border bg-white font-medium text-ink-muted hover:border-border-strong hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Descrição e observações */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="modal-activity-description"
              className="text-[13px] font-semibold"
            >
              Descrição e observações
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <textarea
            id="modal-activity-description"
            rows={3}
            placeholder="Focar nos exercícios 1 a 12 e anotar dúvidas."
            aria-invalid={Boolean(errors.description)}
            className="w-full resize-none rounded-[12px] border border-border bg-white px-3.5 py-3 text-[15px] text-foreground outline-none placeholder:text-ink-subtle focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
            {...register('description')}
          />
          {errors.description && (
            <p role="alert" className="text-xs text-danger">{errors.description.message}</p>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {submitError}
          </div>
        )}

        {/* Rodapé de ações */}
        <div className="mt-1 flex flex-col-reverse items-center justify-end gap-3 border-t border-line-soft pt-5 sm:flex-row">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleClose}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-white px-6 text-[15px] font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-7 text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting
              ? 'Salvando...'
              : isEditing
                ? 'Salvar alterações'
                : 'Salvar atividade'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
