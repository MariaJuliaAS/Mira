import { assertRateLimit } from '@/lib/rateLimit'
import { setRememberMe, supabase } from '@/lib/supabase'
import type { Tables } from '@/types/database'
import { AuthApiError, createAuthApiError } from './errors'

export type Profile = Tables<'profiles'>

export interface SignUpInput {
  fullName: string
  email: string
  password: string
}

export interface SignUpResult {
  needsEmailConfirmation: boolean
  email: string
}

export interface SignInInput {
  email: string
  password: string
  remember: boolean
}

const PENDING_VERIFICATION_EMAIL_KEY = 'mira:pending-verification-email'

function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Fortaleza'
  } catch {
    return 'America/Fortaleza'
  }
}

export function getEmailConfirmationRedirectUrl(): string {
  if (typeof window === 'undefined') {
    return '/auth/callback'
  }
  return `${window.location.origin}/auth/callback`
}

export function savePendingVerificationEmail(email: string): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(PENDING_VERIFICATION_EMAIL_KEY, email.trim())
}

export function getPendingVerificationEmail(): string | null {
  if (typeof window === 'undefined') return null
  return window.sessionStorage.getItem(PENDING_VERIFICATION_EMAIL_KEY)
}

export function clearPendingVerificationEmail(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(PENDING_VERIFICATION_EMAIL_KEY)
}

export async function signUp({ fullName, email, password }: SignUpInput): Promise<SignUpResult> {
  assertRateLimit('auth:signup', { maxRequests: 3, windowMs: 5 * 60_000 })
  const trimmedEmail = email.trim()

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password,
    options: {
      emailRedirectTo: getEmailConfirmationRedirectUrl(),
      data: {
        full_name: fullName.trim(),
        timezone: getBrowserTimezone(),
      },
    },
  })

  if (error) {
    throw createAuthApiError(error)
  }

  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new AuthApiError('Já existe uma conta cadastrada com este e-mail.', 'user_already_exists')
  }

  if (data.session) {
    await supabase.auth.signOut()
    return { needsEmailConfirmation: false, email: trimmedEmail }
  }

  savePendingVerificationEmail(trimmedEmail)
  return { needsEmailConfirmation: true, email: trimmedEmail }
}

export async function signIn({ email, password, remember }: SignInInput) {
  const normalizedEmail = email.trim().toLowerCase()
  assertRateLimit('auth:signin:global', { maxRequests: 10, windowMs: 60_000 })
  if (normalizedEmail) {
    assertRateLimit(`auth:signin:${normalizedEmail}`, {
      maxRequests: 5,
      windowMs: 60_000,
    })
  }

  setRememberMe(remember)

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw createAuthApiError(error)
  }

  return data
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail) {
    assertRateLimit(`auth:resend:${normalizedEmail}`, {
      maxRequests: 1,
      windowMs: 60_000,
    })
  }

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: {
      emailRedirectTo: getEmailConfirmationRedirectUrl(),
    },
  })

  if (error) {
    throw createAuthApiError(error)
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw createAuthApiError(error)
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
