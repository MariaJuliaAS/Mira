import { Link } from 'react-router-dom'
import { BookOpen, Bookmark, Check } from 'lucide-react'
import type { Book } from '../types'
import { BOOK_STATUS_CONFIG, formatShortDatePt, getBookProgressPercent } from '../utils'
import { BookCover } from './BookCover'

interface BookCoverTileProps {
  book: Book
}

export function BookCoverTile({ book }: BookCoverTileProps) {
  return (
    <Link
      to={`/biblioteca/${book.id}`}
      className="group block focus-visible:outline-none"
    >
      <BookCover
        title={book.title}
        coverUrl={book.signedCoverUrl}
        coverColor={book.cover_color}
        className="aspect-[2/3] w-full transition-transform duration-200 group-hover:-translate-y-1"
      />
    </Link>
  )
}

interface BookMetaTileProps {
  book: Book
}

export function BookMetaTile({ book }: BookMetaTileProps) {
  const statusInfo = BOOK_STATUS_CONFIG[book.status]
  const progress = getBookProgressPercent(book)

  return (
    <Link
      to={`/biblioteca/${book.id}`}
      className="group flex flex-col gap-1.5 text-left focus-visible:outline-none"
    >
      <h3 className="line-clamp-2 text-[14px] leading-[18px] font-bold text-foreground group-hover:underline">
        {book.title}
      </h3>

      {book.author && (
        <p className="line-clamp-1 text-xs leading-4 text-ink-muted">
          {book.author}
        </p>
      )}

      <div className="pt-0.5">
        <span
          className={`inline-flex h-[24px] items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold ${statusInfo.bg} ${statusInfo.text}`}
        >
          {book.status === 'finished' ? (
            <Check className="size-3 stroke-[2.5]" />
          ) : book.status === 'reading' ? (
            <BookOpen className="size-3 stroke-[2.2]" />
          ) : (
            <Bookmark className="size-3 stroke-[2.2]" />
          )}
          {statusInfo.label}
        </span>
      </div>

      {book.status === 'reading' && (
        <div className="mt-1 flex flex-col gap-1">
          {progress !== null && (
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-sand-100">
              <div
                style={{ width: `${progress}%` }}
                className="h-full rounded-full bg-butter-600 transition-all"
              />
            </div>
          )}
          <p className="text-[11px] leading-4 text-ink-muted tabular-nums">
            {progress !== null && book.total_pages != null
              ? `${progress}% · pág. ${book.current_page} de ${book.total_pages}`
              : `pág. ${book.current_page}`}
          </p>
        </div>
      )}

      {book.status === 'finished' && book.finished_at && (
        <p className="mt-0.5 text-[11px] leading-4 text-ink-muted">
          Concluído em {formatShortDatePt(book.finished_at)}
        </p>
      )}
    </Link>
  )
}
