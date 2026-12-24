import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, Star } from 'lucide-react'
import { cn } from 'cn'
import { useCourses } from '@/features/courses/hooks/useCourses'
import { useGoals } from '@/features/goals/hooks/useGoals'
import {
  updateBookNotes,
  updateBookRating,
  updateBookStatus,
} from '../api'
import { BookCover } from '../components/BookCover'
import { BookFormModal } from '../components/BookFormModal'
import { DeleteBookModal } from '../components/DeleteBookModal'
import { UpdatePagePopover } from '../components/UpdatePagePopover'
import { useBook } from '../hooks/useBook'
import type { BookStatus } from '../types'
import { formatShortDatePt, getBookProgressPercent } from '../utils'

export function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  const { book, setBook, isLoading, error, refetch } = useBook(bookId)
  const { goals } = useGoals()
  const { courses } = useCourses()

  const [notesDraft, setNotesDraft] = useState<string | null>(null)
  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [notesFeedback, setNotesFeedback] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1176px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="h-5 w-48 animate-pulse rounded-full bg-sand-100" />
        <div className="h-72 animate-pulse rounded-[24px] bg-sand-100" />
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="mx-auto w-full max-w-[1176px] px-5 py-8 sm:px-8 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="mx-auto flex w-full max-w-[640px] flex-col items-center rounded-[24px] border border-border bg-white p-10 text-center">
          <p className="text-sm font-medium text-danger">
            {error ?? 'Livro não encontrado.'}
          </p>
          <div className="mt-5 flex gap-3">
            <Link
              to="/biblioteca"
              className="rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold text-foreground hover:bg-sand-100"
            >
              Voltar para biblioteca
            </Link>
            {error && (
              <button
                type="button"
                onClick={() => void refetch()}
                className="cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-bold text-foreground hover:bg-butter-600"
              >
                Tentar novamente
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const linkedGoal = goals.find((g) => g.id === book.goal_id)
  const linkedCourse = courses.find((c) => c.id === book.course_id)
  const progress = getBookProgressPercent(book)

  const handleStatusChange = async (nextStatus: BookStatus) => {
    if (nextStatus === book.status || isUpdatingStatus) return
    setIsUpdatingStatus(true)
    setActionError(null)
    try {
      const updated = await updateBookStatus(book, nextStatus)
      setBook(updated)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível mudar a estante.',
      )
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleRating = async (value: number) => {
    const nextRating = book.rating === value ? null : value
    setActionError(null)
    try {
      const updated = await updateBookRating(book, nextRating)
      setBook(updated)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível salvar a avaliação.',
      )
    }
  }

  const handleSaveNotes = async () => {
    setIsSavingNotes(true)
    setNotesFeedback(null)
    setActionError(null)
    try {
      const currentNotes = notesDraft ?? book.notes ?? ''
      const updated = await updateBookNotes(book, currentNotes.trim() || null)
      setBook(updated)
      setNotesDraft(null)
      setNotesFeedback('Anotações salvas.')
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível salvar as anotações.',
      )
    } finally {
      setIsSavingNotes(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1176px] flex-col gap-8 px-5 py-8 sm:px-8 lg:px-14 lg:pt-10 lg:pb-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-muted">
        <Link
          to="/biblioteca"
          className="inline-flex items-center gap-1 font-medium text-ink-muted transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Minha biblioteca
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-foreground">{book.title}</span>
      </nav>

      {actionError && (
        <p className="rounded-[14px] bg-danger-bg px-4 py-3 text-xs font-medium text-danger">
          {actionError}
        </p>
      )}

      {/* Layout em 2 colunas */}
      <div className="flex flex-col gap-10 md:flex-row md:items-start">
        {/* Coluna esquerda: capa + ações */}
        <aside className="flex w-full shrink-0 flex-col gap-3 md:w-[230px]">
          <BookCover
            title={book.title}
            coverUrl={book.signedCoverUrl}
            coverColor={book.cover_color}
            className="mx-auto aspect-[2/3] w-[200px] md:w-full"
          />

          <div className="mt-2 flex flex-col gap-2.5">
            {book.status !== 'finished' && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleStatusChange('finished')}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-foreground transition-colors hover:bg-butter-600 disabled:opacity-60"
              >
                <Check className="size-4 stroke-[2.2]" />
                Marcar como concluído
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong hover:bg-sand-100"
            >
              Editar informações
            </button>

            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="mt-1 cursor-pointer py-1.5 text-center text-xs font-semibold text-danger transition-opacity hover:opacity-80"
            >
              Remover da biblioteca
            </button>
          </div>
        </aside>

        {/* Coluna direita: detalhes */}
        <main className="flex min-w-0 flex-1 flex-col gap-6">
          {/* Seletor rápido de estante */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'want_to_read', label: 'Quero ler' },
                { id: 'reading', label: 'Lendo' },
                { id: 'finished', label: 'Já li' },
              ] as const
            ).map((item) => {
              const active = book.status === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => void handleStatusChange(item.id)}
                  className={cn(
                    'h-8 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-primary text-foreground'
                      : 'border border-border bg-white text-ink-muted hover:border-border-strong hover:text-foreground',
                  )}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Título + metadados */}
          <div>
            <h1 className="font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[38px] sm:leading-[42px]">
              {book.title}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {[
                book.author,
                book.started_at ? `Início em ${formatShortDatePt(book.started_at)}` : null,
                book.finished_at
                  ? `Conclusão em ${formatShortDatePt(book.finished_at)}`
                  : book.started_at
                    ? 'Conclusão em aberto'
                    : null,
              ]
                .filter(Boolean)
                .join(' · ') || 'Sem datas registradas'}
            </p>

            {(linkedGoal || linkedCourse) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {linkedGoal && (
                  <Link
                    to={`/objetivos/${linkedGoal.id}`}
                    className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-foreground hover:bg-sand-200"
                  >
                    Objetivo: {linkedGoal.title}
                  </Link>
                )}
                {linkedCourse && (
                  <Link
                    to={`/cursos/${linkedCourse.id}`}
                    className="inline-flex items-center rounded-full bg-butter-100 px-3 py-1 text-xs font-semibold text-foreground hover:bg-butter-200"
                  >
                    Curso: {linkedCourse.title}
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Card de progresso */}
          <section className="flex flex-col gap-3 rounded-[20px] bg-butter-100 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-[0.08em] text-butter-text uppercase">
                  Progresso de leitura
                </p>
                <p className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
                  {book.total_pages != null
                    ? `${book.current_page} de ${book.total_pages} páginas (${progress ?? 0}%)`
                    : `${book.current_page} páginas lidas`}
                </p>
              </div>

              <UpdatePagePopover book={book} onUpdated={setBook} />
            </div>

            {progress !== null && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                <div
                  style={{ width: `${progress}%` }}
                  className={cn(
                    'h-full rounded-full transition-all',
                    book.status === 'finished' ? 'bg-success' : 'bg-butter-600',
                  )}
                />
              </div>
            )}
          </section>

          {/* Sobre o livro */}
          <section className="border-b border-line pb-6">
            <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
              Sobre o livro
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-[22px] text-ink-muted">
              {book.description || 'Nenhuma descrição adicionada ainda.'}
            </p>
          </section>

          {/* Avaliação pessoal */}
          <section className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
              Avaliação pessoal
            </h2>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = (book.rating ?? 0) >= star
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Avaliar com ${star} estrela${star > 1 ? 's' : ''}`}
                    onClick={() => void handleRating(star)}
                    className="cursor-pointer rounded-full p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        'size-6',
                        filled
                          ? 'fill-butter-600 text-butter-600'
                          : 'text-border-strong',
                      )}
                    />
                  </button>
                )
              })}
            </div>
          </section>

          {/* Minhas anotações */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-foreground">
                Minhas anotações
              </h2>

              <div className="flex items-center gap-3">
                {notesFeedback && (
                  <span className="text-xs font-semibold text-success-text">
                    {notesFeedback}
                  </span>
                )}
                <button
                  type="button"
                  disabled={isSavingNotes}
                  onClick={() => void handleSaveNotes()}
                  className="cursor-pointer text-xs font-bold text-butter-text transition-colors hover:text-foreground disabled:opacity-50"
                >
                  {isSavingNotes ? 'Salvando...' : 'Salvar anotações'}
                </button>
              </div>
            </div>

            <textarea
              rows={5}
              value={notesDraft ?? book.notes ?? ''}
              onChange={(e) => {
                setNotesDraft(e.target.value)
                setNotesFeedback(null)
              }}
              placeholder="Registre aprendizados, citações ou pontos para revisar depois..."
              className="w-full rounded-[16px] border border-line bg-cream/60 p-4 text-sm leading-[22px] text-foreground outline-none placeholder:text-ink-subtle focus:border-border-strong focus:bg-white"
            />
          </section>
        </main>
      </div>

      <BookFormModal
        open={isEditOpen}
        book={book}
        onClose={() => setIsEditOpen(false)}
        onSaved={(updated) => setBook(updated)}
      />

      <DeleteBookModal
        book={book}
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => navigate('/biblioteca', { replace: true })}
      />
    </div>
  )
}
