import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type CompleteOnboardingArgs =
  Database['public']['Functions']['complete_onboarding']['Args']

export interface CompleteOnboardingInput {
  weeklyHours: number
  weeklyDays: number
  dailyHours: number
  goal?: {
    title: string
    category?: string
    description?: string
    targetDate?: string
  } | null
}

function getOnboardingErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return 'Não foi possível finalizar sua configuração agora. Tente novamente.'
}

export async function completeOnboarding(input: CompleteOnboardingInput) {
  assertRateLimit('onboarding:complete', { maxRequests: 5, windowMs: 60_000 })
  const args: CompleteOnboardingArgs = {
    p_weekly_hours: input.weeklyHours,
    p_weekly_days: input.weeklyDays,
    p_daily_hours: input.dailyHours,
  }

  if (input.goal?.title.trim()) {
    args.p_goal_title = input.goal.title.trim()
    if (input.goal.category?.trim()) {
      args.p_goal_category = input.goal.category.trim()
    }
    if (input.goal.description?.trim()) {
      args.p_goal_description = input.goal.description.trim()
    }
    if (input.goal.targetDate) {
      args.p_goal_target_date = input.goal.targetDate
    }
  }

  const { data, error } = await supabase.rpc('complete_onboarding', args)

  if (error) {
    throw new Error(getOnboardingErrorMessage(error))
  }

  return data
}
