import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, Trash2, X } from 'lucide-react'
import { cn } from 'cn'
import { Modal } from '@/components/ui/modal'
import { useCourses } from '@/features/courses/hooks/useCourses'
import { useGoals } from '@/features/goals/hooks/useGoals'
import { createBook, updateBook } from '../api'
import { bookFormSchema, type BookFormValues } from '../schemas'
import type { Book } from '../types'
import { BOOK_COVER_THEMES } from '../utils'

interface BookFormModalProps {
  open: boolean
  book?: Book | null
  defaultGoalId?: string | null
  defaultCourseId?: string | null
  onClose: () => void
  onSaved: (book: Book) => void
}

export function BookFormModal({
  open,
  book,
  defaultGoalId,
  defaultCourseId,
  onClose,
  onSaved,
}: BookFormModalProps) {
  const isEditing = Boolean(book)
  const { goals } = useGoals()
  const { courses } = useCourses()

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(
    book?.signedCoverUrl ?? null,
  )
  const [removeCover, setRemoveCover] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const getFormValues = (): BookFormValues => ({
    title: book?.title ?? '',
    author: book?.author ?? '',
    status: book?.status ?? 'want_to_read',
    total_pages: book?.total_pages != null ? String(book.total_pages) : '',
    cover_color: book?.cover_color || BOOK_COVER_THEMES[0].bg,
    description: book?.description ?? '',
    goal_id: book?.goal_id ?? defaultGoalId ?? '',
    course_id: book?.course_id ?? defaultCourseId ?? '',
    started_at: book?.started_at ?? '',
    finished_at: book?.finished_at ?? '',
  })

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: getFormValues(),
  })

  useEffect(() => {
    if (!open) return
    reset({
      title: book?.title ?? '',
      author: book?.author ?? '',
      status: book?.status ?? 'want_to_read',
      total_pages: book?.total_pages != null ? String(book.total_pages) : '',
      cover_color: book?.cover_color || BOOK_COVER_THEMES[0].bg,
      description: book?.description ?? '',
      goal_id: book?.goal_id ?? defaultGoalId ?? '',
      course_id: book?.course_id ?? defaultCourseId ?? '',
      started_at: book?.started_at ?? '',
      finished_at: book?.finished_at ?? '',
    })
  }, [open, book, defaultGoalId, defaultCourseId, reset])

  const watchedStatus = useWatch({ control, name: 'status' })
  const watchedCoverColor = useWatch({ control, name: 'cover_color' })
  const watchedCourseId = useWatch({ control, name: 'course_id' })

  useEffect(() => {
    if (!watchedCourseId) return
    const selectedCourse = courses.find((c) => c.id === watchedCourseId)
    if (selectedCourse?.goal_id) {
      setValue('goal_id', selectedCourse.goal_id, { shouldDirty: true })
    }
  }, [watchedCourseId, courses, setValue])

  useEffect(() => {
    return () => {
      if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewUrl)
      }
    }
  }, [coverPreviewUrl])

  const resetLocalMediaAndError = () => {
    if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl)
    }
    setCoverFile(null)
    setCoverPreviewUrl(book?.signedCoverUrl ?? null)
    setRemoveCover(false)
    setSubmitError(null)
  }

  const handleClose = () => {
    if (!isSubmitting) {
      resetLocalMediaAndError()
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      onClose()
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl)
    }
    setCoverFile(file)
    setRemoveCover(false)
    setCoverPreviewUrl(URL.createObjectURL(file))
  }

  const handleRemoveCover = () => {
    if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl)
    }
    setCoverFile(null)
    setCoverPreviewUrl(null)
    setRemoveCover(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (values: BookFormValues) => {
    setSubmitError(null)
    try {
      const payload = {
        title: values.title.trim(),
        author: values.author?.trim() || null,
        status: values.status,
        total_pages: values.total_pages ? Number(values.total_pages) : null,
        cover_color: values.cover_color,
        description: values.description?.trim() || null,
        goal_id: values.goal_id || null,
        course_id: values.course_id || null,
        started_at: values.started_at || null,
        finished_at: values.finished_at || null,
        coverFile,
      }

      const saved = book
        ? await updateBook(book.id, book, { ...payload, removeCover })
        : await createBook(payload)

      reset(getFormValues())
      resetLocalMediaAndError()
      onSaved(saved)
      onClose()
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível salvar o livro.',
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      ariaLabelledBy="book-form-title"
      className="max-w-[540px] p-7"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
            Minha biblioteca
          </p>
          <h2
            id="book-form-title"
            className="mt-1 font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
          >
            {isEditing ? 'Editar livro' : 'Adicionar livro'}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar modal"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-sand-100 text-ink-muted transition-colors hover:bg-sand-200 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="book-title"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Título do livro
            </label>
            <input
              id="book-title"
              type="text"
              placeholder="Ex.: Código Limpo"
              {...register('title')}
              className="h-11 w-full rounded-[12px] border border-border bg-white px-3.5 text-sm text-foreground outline-none focus:border-foreground"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-danger">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-author"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Autor
            </label>
            <input
              id="book-author"
              type="text"
              placeholder="Ex.: Robert C. Martin"
              {...register('author')}
              className="h-11 w-full rounded-[12px] border border-border bg-white px-3.5 text-sm text-foreground outline-none focus:border-foreground"
            />
            {errors.author && (
              <p role="alert" className="mt-1 text-xs text-danger">{errors.author.message}</p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-foreground">
              Estante
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'want_to_read', label: 'Quero ler' },
                  { id: 'reading', label: 'Lendo' },
                  { id: 'finished', label: 'Já li' },
                ] as const
              ).map((shelf) => {
                const active = watchedStatus === shelf.id
                return (
                  <button
                    key={shelf.id}
                    type="button"
                    onClick={() =>
                      setValue('status', shelf.id, { shouldDirty: true })
                    }
                    className={cn(
                      'h-10 cursor-pointer rounded-full text-xs font-semibold transition-colors',
                      active
                        ? 'bg-primary text-foreground'
                        : 'border border-border bg-white text-ink-muted hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    {shelf.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="book-total-pages"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Total de páginas
              </label>
              <input
                id="book-total-pages"
                type="number"
                min={1}
                placeholder="425"
                {...register('total_pages')}
                className="h-11 w-full rounded-[12px] border border-border bg-white px-3.5 text-sm text-foreground outline-none focus:border-foreground"
              />
              {errors.total_pages && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {errors.total_pages.message}
                </p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-foreground">
                Capa do livro
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-11 flex-1 cursor-pointer rounded-[12px] border border-dashed border-butter-dashed bg-butter-50 px-3 text-xs font-bold text-butter-text transition-colors hover:bg-butter-100"
                >
                  {coverPreviewUrl ? 'Capa selecionada' : 'Enviar capa (opcional)'}
                </button>
                {coverPreviewUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveCover}
                    aria-label="Remover capa"
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-border bg-white text-danger hover:bg-danger-bg/50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">Cor da capa padrão</span>
            <div className="flex items-center gap-2">
              {BOOK_COVER_THEMES.map((theme) => {
                const isSelected =
                  watchedCoverColor?.toLowerCase() === theme.bg.toLowerCase()
                return (
                  <button
                    key={theme.id}
                    type="button"
                    title={theme.label}
                    aria-label={`Cor ${theme.label}`}
                    onClick={() =>
                      setValue('cover_color', theme.bg, { shouldDirty: true })
                    }
                    style={{ backgroundColor: theme.bg }}
                    className={cn(
                      'size-6 cursor-pointer rounded-full border transition-transform',
                      isSelected
                        ? 'scale-110 border-foreground/40 ring-2 ring-foreground ring-offset-2'
                        : 'border-black/10 hover:scale-105',
                    )}
                  />
                )
              })}
            </div>
          </div>

          {(goals.length > 0 || courses.length > 0) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="book-course-id"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Curso (opcional)
                </label>
                <div className="relative">
                  <select
                    id="book-course-id"
                    {...register('course_id')}
                    className="h-10 w-full appearance-none rounded-[12px] border border-border bg-white pr-9 pl-3 text-xs text-foreground outline-none focus:border-foreground"
                  >
                    <option value="">Nenhum curso</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="book-goal-id"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Objetivo (opcional)
                </label>
                <div className="relative">
                  <select
                    id="book-goal-id"
                    {...register('goal_id')}
                    className="h-10 w-full appearance-none rounded-[12px] border border-border bg-white pr-9 pl-3 text-xs text-foreground outline-none focus:border-foreground"
                  >
                    <option value="">Nenhum objetivo</option>
                    {goals.map((goal) => (
                      <option key={goal.id} value={goal.id}>
                        {goal.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted"
                  />
                </div>
              </div>
            </div>
          )}

          {watchedStatus !== 'want_to_read' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="book-started-at"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Data de início (opcional)
                </label>
                <input
                  id="book-started-at"
                  type="date"
                  {...register('started_at')}
                  className="h-10 w-full rounded-[12px] border border-border bg-white px-3 text-xs text-foreground outline-none focus:border-foreground"
                />
              </div>

              {watchedStatus === 'finished' && (
                <div>
                  <label
                    htmlFor="book-finished-at"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Data de conclusão (opcional)
                  </label>
                  <input
                    id="book-finished-at"
                    type="date"
                    {...register('finished_at')}
                    className="h-10 w-full rounded-[12px] border border-border bg-white px-3 text-xs text-foreground outline-none focus:border-foreground"
                  />
                  {errors.finished_at && (
                    <p role="alert" className="mt-1 text-xs text-danger">
                      {errors.finished_at.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="book-description"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Descrição
            </label>
            <textarea
              id="book-description"
              rows={3}
              placeholder="Boas práticas, edição ou por que você quer ler este livro."
              {...register('description')}
              className="w-full rounded-[12px] border border-border bg-white p-3.5 text-sm text-foreground outline-none focus:border-foreground"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-danger">
                {errors.description.message}
              </p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="rounded-[12px] bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger">
              {submitError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="h-11 cursor-pointer rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 cursor-pointer rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600 disabled:opacity-60"
            >
              {isSubmitting ? 'Salvando...' : 'Salvar livro'}
            </button>
          </div>
        </form>
    </Modal>
  )
}
