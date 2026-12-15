import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import {
  computeWeeklyHours,
  formatHoursLabel,
  formatShortDatePt,
  type OnboardingGoalValues,
} from '../schemas'

interface SummaryStepProps {
  goal: OnboardingGoalValues | null
  dailyHours: number
  weeklyDays: number
  isSubmitting: boolean
  onBack: () => void
  onFinish: () => void
}

export function SummaryStep({
  goal,
  dailyHours,
  weeklyDays,
  isSubmitting,
  onBack,
  onFinish,
}: SummaryStepProps) {
  const weeklyHours = computeWeeklyHours(dailyHours, weeklyDays)
  const dailyLabel = formatHoursLabel(dailyHours)
  const weeklyLabel = formatHoursLabel(weeklyHours)
  const formattedDate = goal?.targetDate ? formatShortDatePt(goal.targetDate) : null

  const metaParts: string[] = []
  if (goal?.category) metaParts.push(goal.category)
  if (formattedDate) metaParts.push(`Data-alvo: ${formattedDate}`)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-success-bg text-success">
          <Check className="size-5 stroke-[2.5]" />
        </div>
        <h1 className="font-heading text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[28px] sm:leading-[32px]">
          Tudo pronto para começar!
        </h1>
        <p className="mt-2 max-w-[400px] text-sm leading-5 text-ink-muted">
          Confira o resumo do seu ponto de partida. Você pode ajustar qualquer detalhe depois.
        </p>
      </div>

      <div className="rounded-[20px] border border-line bg-cream/70 p-5">
        {goal ? (
          <div className="flex items-start justify-between gap-3 border-b border-line-soft pb-4">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] leading-4 font-semibold tracking-[0.06em] text-ink-muted uppercase">
                PRIMEIRO OBJETIVO
              </p>
              <p className="mt-1 truncate font-heading text-lg leading-6 font-extrabold tracking-[-0.02em] text-foreground">
                {goal.title}
              </p>
              {metaParts.length > 0 && (
                <p className="mt-1 text-xs leading-4 text-ink-muted">
                  {metaParts.join(' · ')}
                </p>
              )}
            </div>

            <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-success-bg px-2.5 text-xs font-semibold text-success-text">
              <span className="size-1.5 rounded-full bg-success" />
              Ativo
            </span>
          </div>
        ) : (
          <div className="border-b border-line-soft pb-4">
            <p className="text-[11px] leading-4 font-semibold tracking-[0.06em] text-ink-muted uppercase">
              PRIMEIRO OBJETIVO
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Você poderá criar seu primeiro objetivo depois em Meus objetivos.
            </p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 pt-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-muted">Meta diária</span>
            <span className="font-heading text-lg leading-6 font-extrabold text-foreground">
              {dailyLabel}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-muted">Frequência</span>
            <span className="font-heading text-lg leading-6 font-extrabold text-foreground">
              {weeklyDays} dias
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-muted">Meta semanal</span>
            <span className="font-heading text-lg leading-6 font-extrabold text-foreground">
              {weeklyLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between gap-4 border-t border-line-soft pt-5">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
        >
          <ArrowLeft className="size-4 stroke-[2]" />
          Voltar
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onFinish}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
        >
          {isSubmitting ? 'Salvando...' : 'Ir para o meu Dashboard'}
          {!isSubmitting && <ArrowRight className="size-4 stroke-[2.2]" />}
        </button>
      </div>
    </div>
  )
}
