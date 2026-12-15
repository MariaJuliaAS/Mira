import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  CATEGORY_SUGGESTIONS,
  onboardingGoalSchema,
  type OnboardingGoalValues,
} from '../schemas'

interface GoalStepProps {
  initialValues: OnboardingGoalValues
  disabled?: boolean
  onContinue: (values: OnboardingGoalValues) => void
  onSkipGoal: () => void
}

const inputClass =
  'h-12 rounded-[12px] border-border bg-white px-3.5 text-[15px] text-foreground placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive md:text-[15px]'

export function GoalStep({
  initialValues,
  disabled = false,
  onContinue,
  onSkipGoal,
}: GoalStepProps) {
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingGoalValues>({
    resolver: zodResolver(onboardingGoalSchema),
    defaultValues: initialValues,
  })

  return (
    <form
      onSubmit={handleSubmit(onContinue)}
      noValidate
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] leading-4 font-semibold tracking-[0.08em] text-ink-muted uppercase">
          PASSO 1 DE 3
        </p>
        <h1 className="font-heading text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[28px] sm:leading-[32px]">
          Qual é o seu primeiro objetivo?
        </h1>
        <p className="mt-0.5 text-sm leading-5 text-ink-muted">
          Ele já ficará salvo na sua conta para conectar cursos, atividades e sessões.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="onboarding-goal-title"
            className="text-sm font-semibold text-foreground"
          >
            Nome do objetivo
          </Label>
          <Input
            id="onboarding-goal-title"
            type="text"
            placeholder="Aprovação na UFC"
            aria-invalid={!!errors.title}
            disabled={disabled}
            className={inputClass}
            {...register('title')}
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label
            htmlFor="onboarding-goal-category"
            className="text-sm font-semibold text-foreground"
          >
            Categoria
          </Label>
          <Input
            id="onboarding-goal-category"
            type="text"
            placeholder="Processo seletivo"
            aria-invalid={!!errors.category}
            disabled={disabled}
            className={inputClass}
            {...register('category')}
          />
          {errors.category && (
            <p className="text-xs text-destructive">{errors.category.message}</p>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="mr-0.5 text-xs text-ink-subtle">Sugestões:</span>
            {CATEGORY_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={disabled}
                onClick={() =>
                  setValue('category', suggestion, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                className="cursor-pointer rounded-full bg-sand-100 px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-butter-200 hover:text-foreground disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="onboarding-goal-description"
                className="text-sm font-semibold text-foreground"
              >
                Descrição
              </Label>
              <span className="text-xs text-ink-subtle">Opcional</span>
            </div>
            <Input
              id="onboarding-goal-description"
              type="text"
              placeholder="Foco em Cálculo e Algoritmos"
              aria-invalid={!!errors.description}
              disabled={disabled}
              className={inputClass}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="onboarding-goal-date"
                className="text-sm font-semibold text-foreground"
              >
                Data-alvo
              </Label>
              <span className="text-xs text-ink-subtle">Opcional</span>
            </div>
            <Input
              id="onboarding-goal-date"
              type="date"
              disabled={disabled}
              className={inputClass}
              {...register('targetDate')}
            />
          </div>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between gap-4 border-t border-line-soft pt-5">
        <button
          type="button"
          disabled={disabled}
          onClick={onSkipGoal}
          className="cursor-pointer text-sm font-medium text-ink-muted transition-colors hover:text-foreground disabled:opacity-50"
        >
          Pular por enquanto
        </button>

        <button
          type="submit"
          disabled={disabled}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
        >
          Continuar
          <ArrowRight className="size-4 stroke-[2.2]" />
        </button>
      </div>
    </form>
  )
}
