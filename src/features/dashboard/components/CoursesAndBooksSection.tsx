import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, Library } from 'lucide-react'
import { cn } from 'cn'
import type { DashboardBookItem, DashboardCourseItem } from '../types'

interface CoursesAndBooksSectionProps {
  courses: DashboardCourseItem[]
  books: DashboardBookItem[]
  onAddBook: () => void
}

export function CoursesAndBooksSection({
  courses,
  books,
  onAddBook,
}: CoursesAndBooksSectionProps) {
  return (
    <section
      aria-label="Cursos e livros em andamento"
      className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12"
    >
      {/* Meus cursos */}
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3 pb-4">
          <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
            Meus cursos
          </h2>
          <Link
            to="/cursos"
            className="text-[13px] leading-4 font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            Ver todos
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-butter-dashed bg-butter-50 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Nenhum curso em andamento
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Cadastre um curso para acompanhar suas aulas por aqui.
              </p>
            </div>
            <Link
              to="/cursos/novo"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
            >
              <Bookmark className="size-4 text-ink-muted" />
              <span>Cadastrar curso</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-line border-b border-line">
            {courses.map(({ course, percent, lessonsLabel }, idx) => (
              <Link
                key={course.id}
                to={`/cursos/${course.id}`}
                className={cn(
                  'group flex flex-col gap-3 transition-colors hover:bg-cream/50',
                  idx === 0 ? 'pt-1.5 pb-[22px]' : 'py-[22px]',
                )}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0 flex flex-col gap-[3px]">
                    <p className="truncate text-[15px] leading-[18px] font-semibold text-foreground">
                      {course.title}
                    </p>
                    {course.platform && (
                      <p className="truncate text-[13px] leading-4 text-ink-muted">
                        {course.platform}
                      </p>
                    )}
                  </div>
                  {percent !== null && (
                    <span className="shrink-0 font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
                      {percent}%
                    </span>
                  )}
                </div>

                {percent !== null && (
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-butter-200">
                    <div
                      className="h-2 rounded-sm bg-butter-600 transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs leading-4 font-medium text-ink-muted">{lessonsLabel}</p>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Meus livros */}
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3 pb-4">
          <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
            Meus livros
          </h2>
          <Link
            to="/biblioteca"
            className="text-[13px] leading-4 font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            Ver todos
          </Link>
        </div>

        {books.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-butter-dashed bg-butter-50 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Nenhum livro na estante Lendo
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Adicione um livro em leitura para acompanhar suas páginas.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddBook}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
            >
              <Library className="size-4 text-ink-muted" />
              <span>Adicionar livro</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-line border-b border-line">
            {books.map(({ book, percent, pagesLabel }, idx) => (
              <Link
                key={book.id}
                to={`/biblioteca/${book.id}`}
                className={cn(
                  'group flex flex-col gap-3 transition-colors hover:bg-cream/50',
                  idx === 0 ? 'pt-1.5 pb-[22px]' : 'py-[22px]',
                )}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0 flex flex-col gap-[3px]">
                    <p className="truncate text-[15px] leading-[18px] font-semibold text-foreground">
                      {book.title}
                    </p>
                    {book.author && (
                      <p className="truncate text-[13px] leading-4 text-ink-muted">
                        {book.author}
                      </p>
                    )}
                  </div>
                  {percent !== null && (
                    <span className="shrink-0 font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
                      {percent}%
                    </span>
                  )}
                </div>

                {percent !== null && (
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-butter-200">
                    <div
                      className="h-2 rounded-sm bg-butter-600 transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs leading-4 font-medium text-ink-muted">{pagesLabel}</p>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
