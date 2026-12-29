import { FunctionsHttpError } from '@supabase/supabase-js'
import type { Profile } from '@/features/auth/api'
import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import {
  AVATAR_BUCKET,
  getSignedAvatarUrl,
  invalidateAvatarUrlCache,
} from './avatar'
import type {
  CurrentStudyGoals,
  DeleteAccountResult,
  ProfileSummaryStats,
  UpdatePersonalInfoInput,
  UpdateStudyGoalsInput,
} from './types'
import { computeProfileSummaryStats } from './utils'

const PROFILE_COLUMNS =
  'id, full_name, avatar_path, timezone, onboarding_completed_at, created_at, updated_at'

const SESSION_SUMMARY_COLUMNS = 'id, session_date, duration_minutes'

const CURRENT_STUDY_GOALS_COLUMNS =
  'daily_hours_goal, weekly_days_goal, weekly_hours_goal, valid_from'

const PAGE_SIZE = 1000

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function getProfileErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return fallback
}

export async function fetchProfileSummaryStats(): Promise<ProfileSummaryStats> {
  const rows: Array<{ session_date: string; duration_minutes: number | null }> = []
  let from = 0

  while (true) {
    const { data, error } = await supabase
      .from('study_sessions')
      .select(SESSION_SUMMARY_COLUMNS)
      .eq('status', 'completed')
      .is('deleted_at', null)
      .order('session_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      throw new Error(
        getProfileErrorMessage(
          error,
          'Não foi possível carregar os indicadores do seu perfil.',
        ),
      )
    }

    const batch = data ?? []
    rows.push(...batch)
    if (batch.length < PAGE_SIZE) break
    from += PAGE_SIZE
  }

  return computeProfileSummaryStats(rows)
}

export async function fetchCurrentStudyGoals(): Promise<CurrentStudyGoals | null> {
  const { data, error } = await supabase
    .from('current_study_goals')
    .select(CURRENT_STUDY_GOALS_COLUMNS)
    .maybeSingle()

  if (error) {
    throw new Error(
      getProfileErrorMessage(error, 'Não foi possível carregar suas metas de estudo.'),
    )
  }

  if (!data) return null

  return {
    dailyHoursGoal: Number(data.daily_hours_goal) || 2,
    weeklyDaysGoal: Number(data.weekly_days_goal) || 5,
    weeklyHoursGoal: Number(data.weekly_hours_goal) || 10,
    validFrom: data.valid_from ?? null,
  }
}

export async function updatePersonalInfo(
  userId: string,
  input: UpdatePersonalInfoInput,
): Promise<Profile> {
  assertRateLimit('profile:update-info', { maxRequests: 10, windowMs: 60_000 })
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName.trim(),
    })
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getProfileErrorMessage(error, 'Não foi possível salvar suas informações pessoais.'),
    )
  }

  return data
}

export async function uploadProfileAvatar(
  userId: string,
  file: File,
  currentAvatarPath: string | null,
): Promise<Profile> {
  assertRateLimit('storage:upload-avatar', { maxRequests: 5, windowMs: 60_000 })
  const ext = EXT_BY_MIME[file.type] ?? 'jpg'
  const nextPath = `${userId}/avatar-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(nextPath, file, {
      upsert: false,
      contentType: file.type,
    })

  if (uploadError) {
    throw new Error(
      getProfileErrorMessage(uploadError, 'Não foi possível enviar a foto de perfil.'),
    )
  }

  const { data, error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_path: nextPath })
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single()

  if (updateError) {
    await supabase.storage.from(AVATAR_BUCKET).remove([nextPath]).catch(() => undefined)
    throw new Error(
      getProfileErrorMessage(updateError, 'Não foi possível atualizar a foto de perfil.'),
    )
  }

  invalidateAvatarUrlCache(currentAvatarPath)
  await getSignedAvatarUrl(nextPath).catch(() => null)

  if (currentAvatarPath && currentAvatarPath !== nextPath) {
    await supabase.storage
      .from(AVATAR_BUCKET)
      .remove([currentAvatarPath])
      .catch(() => undefined)
  }

  return data
}

export async function removeProfileAvatar(
  userId: string,
  currentAvatarPath: string | null,
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ avatar_path: null })
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getProfileErrorMessage(error, 'Não foi possível remover a foto de perfil.'),
    )
  }

  invalidateAvatarUrlCache(currentAvatarPath)

  if (currentAvatarPath) {
    await supabase.storage
      .from(AVATAR_BUCKET)
      .remove([currentAvatarPath])
      .catch(() => undefined)
  }

  return data
}

export async function updateStudyGoals(
  input: UpdateStudyGoalsInput,
): Promise<CurrentStudyGoals> {
  assertRateLimit('profile:update-goals', { maxRequests: 10, windowMs: 60_000 })
  const { data, error } = await supabase.rpc('set_study_goals', {
    p_daily_hours: input.dailyHoursGoal,
    p_weekly_days: input.weeklyDaysGoal,
    p_weekly_hours: input.weeklyHoursGoal,
  })

  if (error) {
    throw new Error(
      getProfileErrorMessage(error, 'Não foi possível salvar suas metas de estudo.'),
    )
  }

  return {
    dailyHoursGoal: Number(data.daily_hours_goal) || input.dailyHoursGoal,
    weeklyDaysGoal: Number(data.weekly_days_goal) || input.weeklyDaysGoal,
    weeklyHoursGoal: Number(data.weekly_hours_goal) || input.weeklyHoursGoal,
    validFrom: data.valid_from ?? null,
  }
}

export async function deleteAccount(password: string): Promise<DeleteAccountResult> {
  assertRateLimit('profile:delete-account', {
    maxRequests: 3,
    windowMs: 5 * 60_000,
  })
  const { data, error } = await supabase.functions.invoke<DeleteAccountResult>(
    'delete-account',
    {
      body: { password },
    },
  )

  if (error) {
    if (error instanceof FunctionsHttpError) {
      try {
        const body = (await error.context.json()) as {
          code?: string
          error?: string
        }
        if (body?.error) {
          throw new Error(body.error)
        }
      } catch (parsedError) {
        if (parsedError instanceof Error && parsedError.message) {
          throw parsedError
        }
      }
    }

    throw new Error(
      getProfileErrorMessage(
        error,
        'Não foi possível excluir sua conta agora. Tente novamente.',
      ),
    )
  }

  return { deleted: Boolean(data?.deleted) }
}
