import { supabase } from '@/lib/supabase'
import { getAuthErrorMessage } from './errors'

export interface SignUpInput {
  fullName: string
  email: string
  password: string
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

  return data
}
