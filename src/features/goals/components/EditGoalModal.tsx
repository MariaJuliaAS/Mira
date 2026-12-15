import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Archive, Check, X } from 'lucide-react'
import { cn } from 'cn'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { updateGoal } from '../api'
import { editGoalSchema, type EditGoalFormValues } from '../schemas'
import type { Goal, GoalStatus } from '../types'

interface EditGoalModalProps {
  open: boolean
  goal: Goal | null
  onClose: () => void
  onUpdated: (goal: Goal) => void
  onRequestArchive: () => void
}

const STATUS_OPTIONS: { value: Exclude<GoalStatus, 'archived'>; label: string }[] = [
  { value: 'active', label: 'Ativo' },
  { value: 'paused', label: 'Pausado' },
  { value: 'completed', label: 'Concluído' },
]

const inputClass =
  'h-12 rounded-[12px] border-border bg-white px-3.5 text-[15px] text-foreground placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive md:text-[15px]'

export function EditGoalModal({
  open,
  goal,
  onClose,
  onUpdated,
  onRequestArchive,
}: EditGoalModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditGoalFormValues>({
    resolver: zodResolver(editGoalSchema),
    defaultValues: {
      title: '',
      category: '',
      description: '',
      targetDate: '',
      noDeadline: false,
      status: 'active',
    },
  })

  const noDeadline = watch('noDeadline')
  const currentStatus = watch('status')

  useEffect(() => {
    if (open && goal) {
      setSubmitError(null)
      reset({
        title: goal.title,
        category: goal.category ?? '',
        description: goal.description ?? '',
        targetDate: goal.target_date ?? '',
        noDeadline: !goal.target_date,
        status: goal.status,
      })
    }
  }, [open, goal, reset])

  if (!goal) return null

  const onSubmit = async (values: EditGoalFormValues) => {
    setSubmitError(null)
    try {
      const updated = await updateGoal(goal.id, {
        title: values.title,
        category: values.category || null,
        description: values.description || null,
        target_date: values.noDeadline || !values.targetDate ? null : values.targetDate,
        status: values.status,
      })
      onUpdated(updated)
      onClose()
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível salvar as alterações.',
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="edit-goal-title"
      className="max-w-[540px] p-7 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] leading-4 font-semibold tracking-[0.08em] text-ink-muted uppercase">
            EDITAR OBJETIVO
          </p>
          <h2
            id="edit-goal-title"
            className="font-heading text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-foreground"
          >
            {goal.title}
          </h2>
        </div>

        <button
          type="button"
          aria-label="Fechar modal"
          onClick={onClose}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-sand-100 text-ink-muted transition-colors hover:bg-sand-200 hover:text-foreground"
        >
          <X className="size-4 stroke-[2]" />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-5">
        {submitError && (
          <div
            role="alert"
            className="rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {submitError}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edit-goal-name" className="text-sm font-semibold text-foreground">
            Nome do objetivo
          </Label>
          <Input
            id="edit-goal-name"
            type="text"
            aria-invalid={!!errors.title}
            className={inputClass}
            {...register('title')}
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="edit-goal-category"
              className="text-sm font-semibold text-foreground"
            >
              Categoria
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <Input
            id="edit-goal-category"
            type="text"
            placeholder="Ex.: Concurso público, Certificação, Residência..."
            aria-invalid={!!errors.category}
            className={inputClass}
            {...register('category')}
          />
          {errors.category && (
            <p className="text-xs text-destructive">{errors.category.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-foreground">Status</span>
          <div className="grid grid-cols-3 gap-2.5">
            {STATUS_OPTIONS.map((option) => {
              const selected = currentStatus === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setValue('status', option.value)}
                  className={cn(
                    'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] border text-sm font-semibold transition-colors',
                    selected && option.value === 'active'
                      ? 'border-success bg-success-bg text-success-text'
                      : selected && option.value === 'completed'
                        ? 'border-success bg-success-bg text-success-text'
                        : selected && option.value === 'paused'
                          ? 'border-border-strong bg-sand-100 text-foreground'
                          : 'border-border bg-white text-ink-muted hover:bg-sand-100/60',
                  )}
                >
                  {option.value === 'completed' ? (
                    <Check className="size-3.5 stroke-[2.5]" />
                  ) : (
                    <span
                      className={cn(
                        'size-1.5 rounded-full',
                        option.value === 'active'
                          ? 'bg-success'
                          : 'bg-ink-disabled',
                      )}
                    />
                  )}
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="edit-goal-description"
              className="text-sm font-semibold text-foreground"
            >
              Descrição
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <textarea
            id="edit-goal-description"
            rows={3}
            aria-invalid={!!errors.description}
            className="w-full resize-none rounded-[12px] border border-border bg-white px-3.5 py-3 text-[15px] leading-5 text-foreground outline-none placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="edit-goal-date"
              className="text-sm font-semibold text-foreground"
            >
              Prazo ou data-alvo
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <Input
            id="edit-goal-date"
            type="date"
            disabled={noDeadline}
            className={inputClass}
            {...register('targetDate')}
          />
          <div className="flex items-center gap-2.5 pt-0.5">
            <Controller
              control={control}
              name="noDeadline"
              render={({ field }) => (
                <Checkbox
                  id="edit-goal-no-deadline"
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    const isChecked = Boolean(checked)
                    field.onChange(isChecked)
                    if (isChecked) setValue('targetDate', '')
                  }}
                  className="size-4.5 rounded-[5px] border-border-strong data-checked:border-foreground data-checked:bg-foreground data-checked:text-primary [&_svg]:size-3"
                />
              )}
            />
            <Label
              htmlFor="edit-goal-no-deadline"
              className="cursor-pointer text-xs font-medium text-ink-muted"
            >
              Sem prazo definido por enquanto
            </Label>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
          {goal.status !== 'archived' ? (
            <button
              type="button"
              onClick={onRequestArchive}
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-danger transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              <Archive className="size-4 stroke-[2]" />
              Arquivar objetivo
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
