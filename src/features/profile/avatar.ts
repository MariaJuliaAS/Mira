import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export const AVATAR_BUCKET = 'avatars'
export const AVATAR_SIGNED_URL_TTL_SECONDS = 3600

interface CachedAvatarUrl {
  url: string
  expiresAtMs: number
}

const avatarUrlCache = new Map<string, CachedAvatarUrl>()

function getCachedAvatarUrl(avatarPath: string): string | null {
  const cached = avatarUrlCache.get(avatarPath)
  if (!cached) return null
  if (Date.now() >= cached.expiresAtMs) {
    avatarUrlCache.delete(avatarPath)
    return null
  }
  return cached.url
}

export function invalidateAvatarUrlCache(avatarPath?: string | null): void {
  if (!avatarPath) {
    avatarUrlCache.clear()
    return
  }
  avatarUrlCache.delete(avatarPath)
}

export async function getSignedAvatarUrl(
  avatarPath: string | null | undefined,
): Promise<string | null> {
  if (!avatarPath) return null

  const cached = getCachedAvatarUrl(avatarPath)
  if (cached) return cached

  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(avatarPath, AVATAR_SIGNED_URL_TTL_SECONDS)

  if (error || !data?.signedUrl) return null

  avatarUrlCache.set(avatarPath, {
    url: data.signedUrl,
    expiresAtMs: Date.now() + (AVATAR_SIGNED_URL_TTL_SECONDS - 60) * 1000,
  })

  return data.signedUrl
}

export function useSignedAvatarUrl(avatarPath: string | null | undefined): string | null {
  const [resolved, setResolved] = useState<{ path: string; url: string | null } | null>(
    null,
  )

  const cachedUrl = avatarPath ? getCachedAvatarUrl(avatarPath) : null

  useEffect(() => {
    if (!avatarPath || cachedUrl) return

    let active = true
    void getSignedAvatarUrl(avatarPath).then((url) => {
      if (!active) return
      setResolved({ path: avatarPath, url })
    })

    return () => {
      active = false
    }
  }, [avatarPath, cachedUrl])

  if (!avatarPath) return null
  if (cachedUrl) return cachedUrl
  if (resolved && resolved.path === avatarPath) return resolved.url
  return null
}
