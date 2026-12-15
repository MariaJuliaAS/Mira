import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import {
  computeWeeklyHours,
  DAILY_HOURS_OPTIONS,
  formatHoursLabel,
  MAX_DAILY_HOURS,
  MIN_DAILY_HOURS,
  WEEKLY_DAYS_OPTIONS,
} from '../schemas'

interface StudyGoalsStepProps {
  dailyHours: number
  weeklyDays: number
  disabled?: boolean
  onChangeDailyHours: (hours: number) => void
  onChangeDays: (days: number) => void
  onBack: () => void
  onContinue: () => void
}

const isPresetDailyHours = (value: number) =>
  (DAILY_HOURS_OPTIONS as readonly number[]).includes(value)

export function StudyGoalsStep({
  dailyHours,
  weeklyDays,
  disabled = false,
  onChangeDailyHours,
  onChangeDays,
  onBack,
  onContinue,
}: StudyGoalsStepProps) {
  const [isCustomActive, setIsCustomActive] = useState(
    () => !isPresetDailyHours(dailyHours),
  )
  const [customInput, setCustomInput] = useState(() =>
    isPresetDailyHours(dailyHours) ? '' : String(dailyHours).replace('.', ','),
  )
  const [customError, setCustomError] = useState<string | null>(null)

  const weeklyHours = computeWeeklyHours(dailyHours, weeklyDays)
  const dailyLabel = formatHoursLabel(dailyHours)
  const weeklyLabel = formatHoursLabel(weeklyHours)

  const handleSelectPreset = (hours: number) => {
    setIsCustomActive(false)
    setCustomInput('')
    setCustomError(null)
    onChangeDailyHours(hours)
  }

  const handleCustomChange = (rawValue: string) => {
    setIsCustomActive(true)
    const sanitized = rawValue.replace(/[^0-9.,]/g, '')
    setCustomInput(sanitized)

    if (!sanitized.trim()) {
      setCustomError('Informe quantas horas por dia você pretende estudar.')
      return
    }

    const parsed = Number(sanitized.replace(',', '.'))
    if (Number.isNaN(parsed) || parsed < MIN_DAILY_HOURS || parsed > MAX_DAILY_HOURS) {
      setCustomError(
        `Digite um valor entre ${MIN_DAILY_HOURS.toString().replace('.', ',')}h e ${MAX_DAILY_HOURS}h por dia.`,
      )
      return
    }

    setCustomError(null)
    onChangeDailyHours(Number(parsed.toFixed(2)))
  }

  const canContinue = !disabled && !customError && (!isCustomActive || customInput.trim().length > 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] leading-4 font-semibold tracking-[0.08em] text-ink-muted uppercase">
          PASSO 2 DE 3
        </p>
        <h1 className="font-heading text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[28px] sm:leading-[32px]">
          Qual ritmo cabe na sua semana?
        </h1>
        <p className="mt-0.5 text-sm leading-5 text-ink-muted">
          Escolha metas realistas para manter constância sem sobrecarregar sua rotina.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Horas por dia
            </span>
            <span className="text-sm font-bold text-foreground">
              {dailyLabel} / dia
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Horas por dia"
            className="grid grid-cols-3 gap-2 sm:grid-cols-6"
          >
            {DAILY_HOURS_OPTIONS.map((hours) => {
              const selected = !isCustomActive && dailyHours === hours
              return (
                <button
                  key={hours}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => handleSelectPreset(hours)}
                  className={cn(
                    'h-11 cursor-pointer rounded-[12px] border text-sm transition-colors disabled:opacity-50',
                    selected
                      ? 'border-primary bg-primary font-bold text-foreground'
                      : 'border-border bg-white font-medium text-ink-muted hover:bg-sand-100/70 hover:text-foreground',
                  )}
                >
                  {formatHoursLabel(hours)}
                </button>
              )
            })}

            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                aria-label="Outra quantidade de horas por dia"
                aria-invalid={!!customError}
                placeholder="Outro"
                disabled={disabled}
                value={customInput}
                onFocus={() => setIsCustomActive(true)}
                onChange={(e) => handleCustomChange(e.target.value)}
                className={cn(
                  'h-11 w-full rounded-[12px] border bg-white px-2.5 text-center text-sm outline-none transition-colors placeholder:text-ink-subtle disabled:opacity-50',
                  isCustomActive && !customError
                    ? 'border-primary bg-primary/35 font-bold text-foreground ring-2 ring-primary/60'
                    : customError
                      ? 'border-destructive text-foreground ring-2 ring-destructive/20'
                      : 'border-border font-medium text-foreground hover:bg-sand-100/50 focus:border-foreground',
                )}
              />
            </div>
          </div>

          {customError && (
            <p className="text-xs text-destructive">{customError}</p>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Dias de estudo por semana
            </span>
            <span className="text-sm font-bold text-foreground">
              {weeklyDays} dias
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Dias de estudo por semana"
            className="grid grid-cols-3 gap-2 sm:grid-cols-5"
          >
            {WEEKLY_DAYS_OPTIONS.map((days) => {
              const selected = weeklyDays === days
              return (
                <button
                  key={days}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => onChangeDays(days)}
                  className={cn(
                    'h-11 cursor-pointer rounded-[12px] border text-sm transition-colors disabled:opacity-50',
                    selected
                      ? 'border-primary bg-primary font-bold text-foreground'
                      : 'border-border bg-white font-medium text-ink-muted hover:bg-sand-100/70 hover:text-foreground',
                  )}
                >
                  {days} dias
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-[16px] bg-sand-100/80 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">
              Meta semanal sugerida
            </span>
            <span className="text-xs leading-4 text-ink-muted">
              Calculada a partir das suas horas por dia e dias por semana
            </span>
          </div>
          <span className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.02em] whitespace-nowrap text-foreground">
            {weeklyLabel} / semana
          </span>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between gap-4 border-t border-line-soft pt-5">
        <button
          type="button"
          disabled={disabled}
          onClick={onBack}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
        >
          <ArrowLeft className="size-4 stroke-[2]" />
          Voltar
        </button>

        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
        >
          Continuar
          <ArrowRight className="size-4 stroke-[2.2]" />
        </button>
      </div>
    </div>
  )
}
