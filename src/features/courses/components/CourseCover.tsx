import { MonitorPlay } from 'lucide-react'
import { cn } from 'cn'
import { getCoverTheme } from '../utils'

interface CourseCoverProps {
  title: string
  platform?: string | null
  coverUrl?: string | null
  coverColor?: string | null
  variant?: 'banner' | 'square'
  className?: string
}

export function CourseCover({
  title,
  platform,
  coverUrl,
  coverColor,
  variant = 'banner',
  className,
}: CourseCoverProps) {
  const theme = getCoverTheme(coverColor)

  if (coverUrl) {
    return (
      <div
        className={cn(
          'relative overflow-hidden bg-sand-200',
          variant === 'banner' ? 'h-[136px] w-full' : 'size-[76px] rounded-[18px]',
          className,
        )}
      >
        <img
          src={coverUrl}
          alt={`Capa do curso ${title}`}
          className="size-full object-cover"
        />
      </div>
    )
  }

  if (variant === 'square') {
    return (
      <div
        style={{ backgroundColor: theme.bg, color: theme.icon }}
        className={cn(
          'relative flex size-[76px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[18px] px-2 text-center select-none',
          className,
        )}
      >
        {platform && (
          <span className="max-w-full truncate text-[9px] font-bold tracking-[0.06em] uppercase opacity-70">
            {platform}
          </span>
        )}
        <span className="mt-0.5 line-clamp-2 font-heading text-xs leading-tight font-extrabold">
          {title}
        </span>
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: theme.bg }}
      className={cn(
        'relative flex h-[136px] w-full items-center justify-center overflow-hidden select-none',
        className,
      )}
    >
      <span
        aria-hidden
        style={{ backgroundColor: theme.circle }}
        className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full"
      />
      <span
        aria-hidden
        style={{ backgroundColor: theme.circle }}
        className="pointer-events-none absolute -bottom-12 -left-8 size-32 rounded-full"
      />
      <MonitorPlay
        style={{ color: theme.icon }}
        className="relative z-10 size-10 stroke-[1.8]"
      />
    </div>
  )
}
