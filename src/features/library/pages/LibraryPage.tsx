import { useMemo, useState } from 'react'
import { BookOpen, ChevronDown, Plus, Search } from 'lucide-react'
import { cn } from 'cn'
import { useCourses } from '@/features/courses/hooks/useCourses'
import { useGoals } from '@/features/goals/hooks/useGoals'
import { BookFormModal } from '../components/BookFormModal'
import { BookCoverTile, BookMetaTile } from '../components/BookShelfCard'
import { useBooks } from '../hooks/useBooks'
import type { Book, BookStatus } from '../types'
import { sortBooksByShelf } from '../utils'

type ShelfFilter = 'all' | BookStatus

const SHELF_META: Record<
  BookStatus,
  { title: string; subtitle: string; badgeClass: string; emptyText: string }
> = {
  reading: {
    title: 'Lendo',
    subtitle: 'o que está na sua mesa agora',
    badgeClass: 'bg-primary text-foreground',
    emptyText: 'Nenhum livro em leitura no momento.',
  },
  want_to_read: {
    title: 'Quero ler',
    subtitle: 'a fila de leituras futuras',
    badgeClass: 'bg-sand-100 text-ink-muted',
    emptyText: 'Sua lista de próximas leituras está vazia.',
  },
  finished: {
    title: 'Já li',
    subtitle: 'leituras concluídas',
    badgeClass: 'bg-success-bg text-success-text',
    emptyText: 'Você ainda não concluiu nenhum livro.',
  },
}

type ShelfSlot =
  | { kind: 'book'; book: Book }
  | { kind: 'add' }

function chunkSlots(slots: ShelfSlot[], size = 5): ShelfSlot[][] {
  const rows: ShelfSlot[][] = []
  for (let i = 0; i < slots.length; i += size) {
    rows.push(slots.slice(i, i + size))
  }
  return rows
}

export function LibraryPage() {
  const { books, setBooks, isLoading, error, refetch } = useBooks()
  const { goals } = useGoals()
  const { courses } = useCourses()

  const [search, setSearch] = useState('')
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>('all')
  const [goalFilter, setGoalFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter((book) => {
      if (shelfFilter !== 'all' && book.status !== shelfFilter) return false
      if (goalFilter && book.goal_id !== goalFilter) return false
      if (courseFilter && book.course_id !== courseFilter) return false
      if (q) {
        const matchesTitle = book.title.toLowerCase().includes(q)
        const matchesAuthor = (book.author ?? '').toLowerCase().includes(q)
        if (!matchesTitle && !matchesAuthor) return false
      }
      return true
    })
  }, [books, search, shelfFilter, goalFilter, courseFilter])

  const shelves = useMemo(() => sortBooksByShelf(filteredBooks), [filteredBooks])

  const counts = useMemo(() => {
    const all = books.length
    const reading = books.filter((b) => b.status === 'reading').length
    const want_to_read = books.filter((b) => b.status === 'want_to_read').length
    const finished = books.filter((b) => b.status === 'finished').length
    return { all, reading, want_to_read, finished }
  }, [books])

  const handleSaved = (saved: Book) => {
    setBooks((prev) => {
      const exists = prev.some((b) => b.id === saved.id)
      return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [saved, ...prev]
    })
  }

  const visibleShelves: BookStatus[] =
    shelfFilter === 'all'
      ? ['reading', 'want_to_read', 'finished']
      : [shelfFilter]

  return (
    <div className="mx-auto flex w-full max-w-[1176px] flex-col gap-9 px-5 py-8 sm:px-8 lg:px-14 lg:pt-10 lg:pb-14">
      {/* Cabeçalho */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs leading-4 font-medium tracking-[0.08em] text-ink-muted uppercase">
            {counts.all} {counts.all === 1 ? 'LIVRO' : 'LIVROS'} · {counts.reading} EM LEITURA
          </p>
          <h1 className="mt-1.5 font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            Minha biblioteca
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-foreground transition-colors hover:bg-butter-600"
        >
          <Plus className="size-4" />
          Adicionar livro
        </button>
      </header>

      {/* Filtros e busca */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Todos', count: counts.all },
                { id: 'want_to_read', label: 'Quero ler', count: counts.want_to_read },
                { id: 'reading', label: 'Lendo', count: counts.reading },
                { id: 'finished', label: 'Já li', count: counts.finished },
              ] as const
            ).map((pill) => {
              const active = shelfFilter === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setShelfFilter(pill.id)}
                  className={cn(
                    'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-primary text-foreground'
                      : 'border border-border bg-white text-ink-muted hover:border-border-strong hover:text-foreground',
                  )}
                >
                  <span>{pill.label}</span>
                  <span className="text-[11px] font-medium opacity-75 tabular-nums">
                    {pill.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full md:w-[280px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título ou autor"
              className="h-10 w-full rounded-full border border-border bg-white pr-4 pl-10 text-xs text-foreground outline-none placeholder:text-ink-subtle focus:border-border-strong"
            />
          </div>
        </div>

        {(goals.length > 0 || courses.length > 0) && (
          <div className="flex flex-wrap items-center gap-2">
            {goals.length > 0 && (
              <div className="relative">
                <select
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value)}
                  aria-label="Filtrar por objetivo"
                  className="h-8 cursor-pointer appearance-none rounded-full border border-border bg-white pr-8 pl-3.5 text-xs text-ink-muted outline-none focus:border-border-strong"
                >
                  <option value="">Todos os objetivos</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-muted"
                />
              </div>
            )}

            {courses.length > 0 && (
              <div className="relative">
                <select
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  aria-label="Filtrar por curso"
                  className="h-8 cursor-pointer appearance-none rounded-full border border-border bg-white pr-8 pl-3.5 text-xs text-ink-muted outline-none focus:border-border-strong"
                >
                  <option value="">Todos os cursos</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-muted"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Conteúdo */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-[14px] bg-sand-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-border bg-white p-8 text-center">
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 cursor-pointer rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold text-foreground hover:bg-sand-100"
          >
            Tentar novamente
          </button>
        </div>
      ) : books.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[24px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 px-6 py-14 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary text-foreground">
            <BookOpen className="size-6" />
          </div>
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Sua biblioteca está vazia
          </h2>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            Adicione seu primeiro livro para acompanhar páginas lidas, avaliações e anotações de estudo.
          </p>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600"
          >
            <Plus className="size-4" />
            Adicionar livro
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {visibleShelves.map((shelf) => {
            const shelfBooks = shelves[shelf]
            const meta = SHELF_META[shelf]
            const slots: ShelfSlot[] = shelfBooks.map((book) => ({
              kind: 'book',
              book,
            }))
            if (shelf === 'want_to_read') {
              slots.push({ kind: 'add' })
            }
            const rows = chunkSlots(slots, 5)

            return (
              <section key={shelf} className="flex flex-col gap-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
                    {meta.title}
                  </h2>
                  <span
                    className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${meta.badgeClass}`}
                  >
                    {shelfBooks.length}
                  </span>
                  <span className="text-xs text-ink-muted">{meta.subtitle}</span>
                </div>

                {rows.length > 0 ? (
                  <div className="flex flex-col gap-8">
                    {rows.map((row, rowIdx) => (
                      <div key={`${shelf}-row-${rowIdx}`}>
                        {/* Capas na prateleira */}
                        <div className="grid grid-cols-2 items-end gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {row.map((slot) =>
                            slot.kind === 'book' ? (
                              <BookCoverTile key={slot.book.id} book={slot.book} />
                            ) : (
                              <button
                                key="add-book-slot"
                                type="button"
                                onClick={() => setIsAddOpen(true)}
                                className="flex aspect-[2/3] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 p-4 text-center transition-colors hover:bg-butter-100/70"
                              >
                                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-foreground">
                                  <Plus className="size-5" />
                                </span>
                                <span className="text-xs font-bold text-foreground">
                                  Adicionar livro
                                </span>
                              </button>
                            ),
                          )}
                        </div>

                        {/* Prateleira visual */}
                        <div
                          aria-hidden
                          className="mt-3 h-3 w-full rounded-full bg-gradient-to-b from-[#ECE4D1] to-[#E0D5BC] shadow-[0_4px_10px_rgba(36,33,26,0.06)] dark:from-[#302B23] dark:to-[#24201A] dark:shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
                        />

                        {/* Metadados abaixo da prateleira */}
                        <div className="mt-3.5 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {row.map((slot) =>
                            slot.kind === 'book' ? (
                              <BookMetaTile key={`meta-${slot.book.id}`} book={slot.book} />
                            ) : (
                              <div key="meta-add-slot" />
                            ),
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-ink-muted">{meta.emptyText}</p>
                )}
              </section>
            )
          })}
        </div>
      )}

      <BookFormModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  )
}
