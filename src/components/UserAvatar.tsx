import { useState } from 'react'
import { cn } from 'cn'
import { useSignedAvatarUrl } from '@/features/profile/avatar'
import { getInitials } from '@/features/profile/utils'

interface UserAvatarProps {
  name: string
  avatarPath?: string | null
  size?: 'sm' | 'lg'
  className?: string
}

export function UserAvatar({
  name,
  avatarPath,
  size = 'sm',
  className,
}: UserAvatarProps) {
  const signedUrl = useSignedAvatarUrl(avatarPath)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const initials = getInitials(name)
  const showImage = Boolean(signedUrl && failedUrl !== signedUrl)

  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-bold text-foreground select-none',
        size === 'lg' ? 'size-[72px] font-heading text-[26px] font-extrabold' : 'size-9 text-xs',
        className,
      )}
    >
      {showImage && signedUrl ? (
        <img
          src={signedUrl}
          alt={`Foto de ${name}`}
          onError={() => setFailedUrl(signedUrl)}
          className="size-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  )
}
