import { supabase } from '@/lib/supabase'
import type { Json } from '@/types/database'
import { parseThemeMode } from './storage'
import type { ThemeMode } from './types'

function getThemeErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Sem conexão para sincronizar o tema na conta. A preferência foi mantida neste dispositivo.'
    }
  }
  return fallback
}

function isPlainObject(value: unknown): value is Record<string, Json | undefined> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function fetchUserThemePreference(
  userId: string,
): Promise<ThemeMode | null> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('display_prefs')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(
      getThemeErrorMessage(error, 'Não foi possível carregar a preferência de tema da conta.'),
    )
  }

  if (!data || !isPlainObject(data.display_prefs)) {
    return null
  }

  return parseThemeMode(data.display_prefs.theme)
}

export async function saveUserThemePreference(
  userId: string,
  theme: ThemeMode,
): Promise<void> {
  const { data: existing, error: fetchError } = await supabase
    .from('user_settings')
    .select('display_prefs')
    .eq('user_id', userId)
    .maybeSingle()

  if (fetchError) {
    throw new Error(
      getThemeErrorMessage(
        fetchError,
        'Não foi possível sincronizar o tema na sua conta agora. A preferência foi mantida neste dispositivo.',
      ),
    )
  }

  const currentPrefs =
    existing && isPlainObject(existing.display_prefs) ? existing.display_prefs : {}

  const nextPrefs: Record<string, Json | undefined> = {
    ...currentPrefs,
    theme,
  }

  const { error: upsertError } = await supabase
    .from('user_settings')
    .upsert(
      {
        user_id: userId,
        display_prefs: nextPrefs as NonNullable<Json>,
      },
      { onConflict: 'user_id' },
    )

  if (upsertError) {
    throw new Error(
      getThemeErrorMessage(
        upsertError,
        'Não foi possível sincronizar o tema na sua conta agora. A preferência foi mantida neste dispositivo.',
      ),
    )
  }
}
