import { setRememberMe, supabase } from '@/lib/supabase'
import type { Tables } from '@/types/database'
import { getAuthErrorMessage } from './errors'

export type Profile = Tables<'profiles'>

export interface SignUpInput {
  fullName: string
  email: string
  password: string
}

export interface SignInInput {
  email: string
  password: string
  remember: boolean
}

function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Fortaleza'
  } catch {
    return 'America/Fortaleza'
  }
}

export async function signUp({ fullName, email, password }: SignUpInput) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        timezone: getBrowserTimezone(),
      },
    },
  })

  if (error) {
    throw new Error(getAuthErrorMessage(error))
  }

  if (data.session) {
    await supabase.auth.signOut()
  }

  return data
}

export async function signIn({ email, password, remember }: SignInInput) {
  setRememberMe(remember)

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error(getAuthErrorMessage(error))
  }

  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(getAuthErrorMessage(error))
  }
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_path, timezone, onboarding_completed_at, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data
}
