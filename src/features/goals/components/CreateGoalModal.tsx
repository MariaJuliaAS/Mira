import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, X } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { createGoal } from '../api'
import { createGoalSchema, type CreateGoalFormValues } from '../schemas'
import type { Goal } from '../types'

interface CreateGoalModalProps {
  open: boolean
  onClose: () => void
  onCreated: (goal: Goal) => void
}

const inputClass =
  'h-12 rounded-[12px] border-border bg-white px-3.5 text-[15px] text-foreground placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive md:text-[15px]'

export function CreateGoalModal({ open, onClose, onCreated }: CreateGoalModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateGoalFormValues>({
    resolver: zodResolver(createGoalSchema),
    defaultValues: {
      title: '',
      category: '',
      description: '',
      targetDate: '',
      noDeadline: false,
    },
  })

  const noDeadline = watch('noDeadline')

  useEffect(() => {
    if (open) {
      setSubmitError(null)
      reset({
        title: '',
        category: '',
        description: '',
        targetDate: '',
        noDeadline: false,
      })
    }
  }, [open, reset])

  const onSubmit = async (values: CreateGoalFormValues) => {
    setSubmitError(null)
    try {
      const created = await createGoal({
        title: values.title,
        category: values.category || null,
        description: values.description || null,
        target_date: values.noDeadline || !values.targetDate ? null : values.targetDate,
      })
      onCreated(created)
      onClose()
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível criar o objetivo.',
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="create-goal-title"
      className="max-w-[540px] p-7 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] leading-4 font-semibold tracking-[0.08em] text-ink-muted uppercase">
            NOVO OBJETIVO
          </p>
          <h2
            id="create-goal-title"
            className="font-heading text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-foreground"
          >
            O que você quer alcançar?
          </h2>
          <p className="mt-1 text-sm leading-5 text-ink-muted">
            Defina sua meta para conectar cursos, atividades e sessões de estudo.
          </p>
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
          <Label htmlFor="create-goal-name" className="text-sm font-semibold text-foreground">
            Nome do objetivo
          </Label>
          <Input
            id="create-goal-name"
            type="text"
            placeholder="Certificação AWS Solutions Architect"
            aria-invalid={!!errors.title}
            className={inputClass}
            {...register('title')}
          />
          {errors.title && (
            <p role="alert" className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="create-goal-category"
              className="text-sm font-semibold text-foreground"
            >
              Categoria
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <Input
            id="create-goal-category"
            type="text"
            placeholder="Ex.: Concurso público, Certificação, Residência..."
            aria-invalid={!!errors.category}
            className={inputClass}
            {...register('category')}
          />
          {errors.category && (
            <p role="alert" className="text-xs text-destructive">{errors.category.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="create-goal-description"
              className="text-sm font-semibold text-foreground"
            >
              Descrição
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <textarea
            id="create-goal-description"
            rows={3}
            placeholder="Ex.: Focar em arquitetura na nuvem, simulados oficiais e revisão semanal dos serviços principais."
            aria-invalid={!!errors.description}
            className="w-full resize-none rounded-[12px] border border-border bg-white px-3.5 py-3 text-[15px] leading-5 text-foreground outline-none placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive"
            {...register('description')}
          />
          {errors.description && (
            <p role="alert" className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="create-goal-date"
              className="text-sm font-semibold text-foreground"
            >
              Prazo ou data-alvo
            </Label>
            <span className="text-xs text-ink-subtle">Opcional</span>
          </div>
          <Input
            id="create-goal-date"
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
                  id="create-goal-no-deadline"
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
              htmlFor="create-goal-no-deadline"
              className="cursor-pointer text-xs font-medium text-ink-muted"
            >
              Sem prazo definido por enquanto
            </Label>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3 border-t border-line-soft pt-5">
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
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
          >
            <Plus className="size-4 stroke-[2.2]" />
            {isSubmitting ? 'Criando...' : 'Criar objetivo'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
