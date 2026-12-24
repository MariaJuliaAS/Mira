import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import type { Book } from '../types'
import { BOOK_STATUS_CONFIG, getBookProgressPercent } from '../utils'
import { BookCover } from './BookCover'

interface LinkedBooksSectionProps {
  books: Book[]
  isLoading?: boolean
  error?: string | null
  emptyDescription?: string
  initialLimit?: number
  className?: string
}

export function LinkedBooksSection({
  books,
  isLoading = false,
  error = null,
  emptyDescription = 'Quando você vincular livros na sua biblioteca, eles aparecerão aqui.',
  initialLimit = 6,
  className,
}: LinkedBooksSectionProps) {
  const [showAll, setShowAll] = useState(false)
  const visibleBooks = showAll ? books : books.slice(0, initialLimit)
  return (
    <section className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
          Livros vinculados
        </h2>
        <div className="flex items-center gap-3">
          {!isLoading && !error && (
            <span className="text-xs font-semibold text-ink-muted">
              {books.length} {books.length === 1 ? 'livro' : 'livros'}
            </span>
          )}
          <Link
            to="/biblioteca"
            className="text-xs font-semibold text-ink-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Ver biblioteca
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-[20px] bg-sand-100/70"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[20px] border border-border bg-white px-6 py-6 text-sm text-danger">
          {error}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-[20px] border border-border bg-white px-6 py-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            Nenhum livro vinculado
          </p>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleBooks.map((book) => {
            const statusStyle = BOOK_STATUS_CONFIG[book.status]
            const percent = getBookProgressPercent(book)

            return (
              <Link
                key={book.id}
                to={`/biblioteca/${book.id}`}
                className="group flex items-start gap-4 rounded-[20px] border border-border bg-white p-4 transition-colors hover:border-border-strong"
              >
                <BookCover
                  title={book.title}
                  coverUrl={book.signedCoverUrl}
                  coverColor={book.cover_color}
                  className="h-24 w-[68px] shrink-0 rounded-[12px]"
                  iconClassName="size-5"
                />

                <div className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      'inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold',
                      statusStyle.bg,
                      statusStyle.text,
                    )}
                  >
                    <span className={cn('size-1.5 rounded-full', statusStyle.dot)} />
                    {statusStyle.label}
                  </span>

                  <h3 className="mt-2 line-clamp-2 font-heading text-base leading-5 font-extrabold tracking-[-0.02em] text-foreground group-hover:underline">
                    {book.title}
                  </h3>

                  {book.author && (
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {book.author}
                    </p>
                  )}

                  <div className="mt-3 flex flex-col gap-1.5">
                    {percent !== null && book.total_pages ? (
                      <>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-ink-muted">
                          <span>
                            {book.current_page} de {book.total_pages} págs
                          </span>
                          <span className="font-semibold text-foreground">
                            {percent}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                          <div
                            style={{ width: `${percent}%` }}
                            className={cn(
                              'h-full rounded-full transition-all',
                              book.status === 'finished'
                                ? 'bg-success'
                                : 'bg-butter-500',
                            )}
                          />
                        </div>
                      </>
                    ) : (
                      <span className="text-[11px] font-medium text-ink-muted">
                        {book.current_page > 0
                          ? `${book.current_page} págs lidas`
                          : 'Sem páginas registradas'}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {!isLoading && !error && books.length > initialLimit && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="inline-flex h-9 cursor-pointer items-center self-start rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70"
        >
          {showAll ? 'Mostrar menos' : `Ver todos (${books.length})`}
        </button>
      )}
    </section>
  )
}
