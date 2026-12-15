import { Check } from 'lucide-react'
import { cn } from 'cn'
import { MiraLogo } from '@/components/MiraLogo'

export type OnboardingStep = 1 | 2 | 3

interface OnboardingHeaderProps {
  currentStep: OnboardingStep
  isSkipping: boolean
  onSkipAll: () => void
}

const STEPS: { id: OnboardingStep; label: string }[] = [
  { id: 1, label: 'Seu objetivo' },
  { id: 2, label: 'Suas metas' },
  { id: 3, label: 'Finalização' },
]

export function OnboardingHeader({
  currentStep,
  isSkipping,
  onSkipAll,
}: OnboardingHeaderProps) {
  return (
    <header className="grid w-full grid-cols-[1fr_auto] items-center gap-4 px-6 py-5 sm:grid-cols-[1fr_auto_1fr] sm:px-10 lg:px-14">
      <div className="justify-self-start">
        <MiraLogo variant="circle" />
      </div>

      <nav
        aria-label="Progresso da configuração"
        className="order-3 col-span-2 flex items-center justify-center gap-2 sm:order-none sm:col-span-1 sm:gap-3"
      >
        {STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep
          const isCurrent = step.id === currentStep

          return (
            <div key={step.id} className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-none transition-colors',
                    isCompleted && 'bg-success-bg text-success',
                    isCurrent && 'bg-foreground font-bold text-white',
                    !isCompleted &&
                      !isCurrent &&
                      'border border-border-strong bg-white font-medium text-ink-muted',
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-3 stroke-[2.8]" />
                  ) : (
                    step.id
                  )}
                </span>
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'text-xs leading-4 whitespace-nowrap',
                    isCurrent
                      ? 'font-semibold text-foreground'
                      : 'font-medium text-ink-muted',
                  )}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="h-px w-5 bg-border-strong/70 sm:w-8"
                />
              )}
            </div>
          )
        })}
      </nav>

      <div className="justify-self-end">
        {currentStep < 3 ? (
          <button
            type="button"
            disabled={isSkipping}
            onClick={onSkipAll}
            className="cursor-pointer text-xs font-medium text-ink-muted transition-colors hover:text-foreground disabled:opacity-50"
          >
            {isSkipping ? 'Salvando...' : 'Pular configuração'}
          </button>
        ) : (
          <span aria-hidden className="block w-1" />
        )}
      </div>
    </header>
  )
}
