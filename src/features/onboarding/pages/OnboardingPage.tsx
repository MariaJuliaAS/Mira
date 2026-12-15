import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import { completeOnboarding } from '../api'
import { GoalStep } from '../components/GoalStep'
import {
  OnboardingHeader,
  type OnboardingStep,
} from '../components/OnboardingHeader'
import { StudyGoalsStep } from '../components/StudyGoalsStep'
import { SummaryStep } from '../components/SummaryStep'
import {
  computeWeeklyHours,
  DEFAULT_ONBOARDING_DAILY_HOURS,
  DEFAULT_ONBOARDING_DAYS,
  SKIP_DEFAULT_DAILY_HOURS,
  SKIP_DEFAULT_DAYS,
  type OnboardingGoalValues,
} from '../schemas'

const EMPTY_GOAL: OnboardingGoalValues = {
  title: '',
  category: '',
  description: '',
  targetDate: '',
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()

  const [step, setStep] = useState<OnboardingStep>(1)
  const [goalDraft, setGoalDraft] = useState<OnboardingGoalValues>(EMPTY_GOAL)
  const [skippedGoal, setSkippedGoal] = useState(false)
  const [dailyHours, setDailyHours] = useState<number>(DEFAULT_ONBOARDING_DAILY_HOURS)
  const [weeklyDays, setWeeklyDays] = useState<number>(DEFAULT_ONBOARDING_DAYS)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleGoalContinue = (values: OnboardingGoalValues) => {
    setSubmitError(null)
    setGoalDraft(values)
    setSkippedGoal(false)
    setStep(2)
  }

  const handleSkipGoal = () => {
    setSubmitError(null)
    setSkippedGoal(true)
    setStep(2)
  }

  const handleSkipAll = async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      await completeOnboarding({
        dailyHours: SKIP_DEFAULT_DAILY_HOURS,
        weeklyDays: SKIP_DEFAULT_DAYS,
        weeklyHours: computeWeeklyHours(SKIP_DEFAULT_DAILY_HOURS, SKIP_DEFAULT_DAYS),
        goal: null,
      })
      await refreshProfile()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a configuração agora.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFinish = async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const goalPayload =
        !skippedGoal && goalDraft.title.trim()
          ? {
              title: goalDraft.title,
              category: goalDraft.category,
              description: goalDraft.description,
              targetDate: goalDraft.targetDate,
            }
          : null

      await completeOnboarding({
        dailyHours,
        weeklyDays,
        weeklyHours: computeWeeklyHours(dailyHours, weeklyDays),
        goal: goalPayload,
      })
      await refreshProfile()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível finalizar sua configuração agora.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-butter-100">
      <OnboardingHeader
        currentStep={step}
        isSkipping={isSubmitting}
        onSkipAll={() => void handleSkipAll()}
      />

      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-2 pb-10 sm:px-6">
        <section
          aria-label="Configuração inicial"
          className="w-full max-w-[540px] rounded-[28px] border border-line bg-white p-7 shadow-float sm:p-9"
        >
          {submitError && (
            <div
              role="alert"
              className="mb-5 rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
            >
              {submitError}
            </div>
          )}

          {step === 1 && (
            <GoalStep
              initialValues={goalDraft}
              disabled={isSubmitting}
              onContinue={handleGoalContinue}
              onSkipGoal={handleSkipGoal}
            />
          )}

          {step === 2 && (
            <StudyGoalsStep
              dailyHours={dailyHours}
              weeklyDays={weeklyDays}
              disabled={isSubmitting}
              onChangeDailyHours={setDailyHours}
              onChangeDays={setWeeklyDays}
              onBack={() => setStep(1)}
              onContinue={() => {
                setSubmitError(null)
                setStep(3)
              }}
            />
          )}

          {step === 3 && (
            <SummaryStep
              goal={skippedGoal ? null : goalDraft}
              dailyHours={dailyHours}
              weeklyDays={weeklyDays}
              isSubmitting={isSubmitting}
              onBack={() => setStep(2)}
              onFinish={() => void handleFinish()}
            />
          )}
        </section>

        {step < 3 && (
          <p className="mt-4 max-w-[540px] text-center text-xs leading-4.5 text-ink-muted">
            {step === 1
              ? 'Se pular, a Mira configura metas padrão (2h por dia e 5 dias por semana) que você pode ajustar quando quiser.'
              : 'Se pular, a Mira configura metas padrão (2h por dia e 5 dias por semana) que você pode ajustar depois.'}
          </p>
        )}
      </main>
    </div>
  )
}
