import { BookOpen } from 'lucide-react'
import { cn } from 'cn'
import { getBookCoverTheme } from '../utils'

interface BookCoverProps {
  title: string
  coverUrl?: string | null
  coverColor: string
  className?: string
  iconClassName?: string
}

export function BookCover({
  title,
  coverUrl,
  coverColor,
  className,
  iconClassName,
}: BookCoverProps) {
  const theme = getBookCoverTheme(coverColor)

  if (coverUrl) {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-l-[4px] rounded-r-[14px] border border-black/10 border-l-[6px] border-l-black/15 bg-sand-200 shadow-[0_8px_18px_rgba(36,33,26,0.10)]',
          className,
        )}
      >
        <img
          src={coverUrl}
          alt={`Capa do livro ${title}`}
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: theme.bg }}
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-l-[4px] rounded-r-[14px] border border-black/5 border-l-[6px] border-l-black/10 shadow-[0_8px_18px_rgba(36,33,26,0.08)]',
        className,
      )}
    >
      <div
        aria-hidden
        style={{ backgroundColor: theme.circle }}
        className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full"
      />
      <BookOpen
        style={{ color: theme.icon }}
        className={cn('relative z-10 size-9 stroke-[1.8]', iconClassName)}
      />
    </div>
  )
}
