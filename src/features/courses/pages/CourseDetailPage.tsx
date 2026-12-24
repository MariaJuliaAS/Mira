import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  Minus,
  Plus,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { cn } from 'cn'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useGoal } from '@/features/goals/hooks/useGoal'
import { listBooksByCourse } from '@/features/library/api'
import { LinkedBooksSection } from '@/features/library/components/LinkedBooksSection'
import type { Book } from '@/features/library/types'
import { CompactSessionList } from '@/features/sessions/components/CompactSessionList'
import { useCourseSessions } from '@/features/sessions/hooks/useEntitySessions'
import {
  formatDurationZeroPaddedHours,
  summarizeSessions,
} from '@/features/sessions/utils'
import { updateCourseCompletedLessons } from '../api'
import { CourseCover } from '../components/CourseCover'
import { DeleteCourseModal } from '../components/DeleteCourseModal'
import { useCourse } from '../hooks/useCourse'
import {
  computeAveragePerLesson,
  computeCoursePercentage,
  computeRemainingHoursEstimate,
  COURSE_STATUS_CONFIG,
  formatHoursShort,
} from '../utils'

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { course, setCourse, isLoading, error, refetch } = useCourse(courseId)
  const { goal: linkedGoal } = useGoal(course?.goal_id ?? undefined)
  const { sessions: courseSessions } = useCourseSessions(courseId)

  const sessionSummary = useMemo(
    () => summarizeSessions(courseSessions),
    [courseSessions],
  )

  const [isUpdatingLessons, setIsUpdatingLessons] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [linkedBooks, setLinkedBooks] = useState<Book[]>([])
  const [isLoadingBooks, setIsLoadingBooks] = useState(Boolean(courseId))
  const [booksError, setBooksError] = useState<string | null>(null)

  useEffect(() => {
    if (!courseId) return
    let cancelled = false

    async function loadBooks(id: string) {
      try {
        const data = await listBooksByCourse(id)
        if (!cancelled) {
          setLinkedBooks(data)
          setBooksError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setBooksError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar os livros vinculados.',
          )
        }
      } finally {
        if (!cancelled) setIsLoadingBooks(false)
      }
    }

    void loadBooks(courseId)
    return () => {
      cancelled = true
    }
  }, [courseId])

  const handleAdjustLessons = async (delta: number) => {
    if (!course) return
    const nextValue = course.completed_lessons + delta
    if (nextValue < 0) return
    if (course.total_lessons != null && nextValue > course.total_lessons) return

    setIsUpdatingLessons(true)
    setActionError(null)
    try {
      const updated = await updateCourseCompletedLessons(course.id, nextValue)
      setCourse(updated)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o progresso das aulas.',
      )
    } finally {
      setIsUpdatingLessons(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-7 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="h-5 w-44 animate-pulse rounded bg-sand-100" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-sand-100/60" />
        <div className="h-36 w-full animate-pulse rounded-[20px] bg-butter-100/70" />
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col items-start gap-4 px-6 py-10 md:px-10 lg:px-14">
        <Link
          to="/cursos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Voltar para Meus cursos
        </Link>
        <div className="w-full rounded-[24px] border border-border bg-white p-8">
          <h1 className="font-heading text-2xl font-extrabold text-foreground">
            {error ? 'Não foi possível carregar este curso' : 'Curso não encontrado'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {error ?? 'Ele pode ter sido removido ou o endereço não existe.'}
          </p>
          {error && (
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-foreground hover:bg-butter-600/80"
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    )
  }

  const statusStyle = COURSE_STATUS_CONFIG[course.status]
  const percentage = computeCoursePercentage(
    course.completed_lessons,
    course.total_lessons,
  )
  const remainingLessons =
    course.total_lessons != null
      ? Math.max(0, course.total_lessons - course.completed_lessons)
      : null
  const avgPerLesson = computeAveragePerLesson(
    course.total_hours,
    course.total_lessons,
  )
  const remainingHours = computeRemainingHoursEstimate(
    course.total_hours,
    course.total_lessons,
    course.completed_lessons,
  )

  const canDecrement = !isUpdatingLessons && course.completed_lessons > 0
  const canIncrement =
    !isUpdatingLessons &&
    (course.total_lessons == null ||
      course.completed_lessons < course.total_lessons)

  const subtitleParts: string[] = []
  if (remainingLessons != null) {
    subtitleParts.push(
      remainingLessons === 0
        ? 'Todas as aulas concluídas'
        : remainingLessons === 1
          ? 'Falta 1 aula'
          : `Faltam ${remainingLessons} aulas`,
    )
  }
  if (course.total_hours != null) {
    subtitleParts.push(`carga horária de ${formatHoursShort(course.total_hours).replace(' ', '')}`)
  }
  if (avgPerLesson && remainingHours) {
    subtitleParts.push(`(~${avgPerLesson} por aula · ~${remainingHours} estimadas restantes)`)
  }

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-8 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      <header className="flex flex-col gap-5">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[13px] leading-4 text-ink-muted"
        >
          <Link
            to="/cursos"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" />
            Meus cursos
          </Link>
          <span aria-hidden>/</span>
          <span className="truncate font-semibold text-foreground">{course.title}</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex items-start gap-5">
            <CourseCover
              title={course.title}
              platform={course.platform}
              coverUrl={course.signedCoverUrl}
              coverColor={course.cover_color}
              variant="square"
              className="size-[84px] rounded-[20px]"
            />

            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs leading-4">
                {linkedGoal && (
                  <Link
                    to={`/objetivos/${linkedGoal.id}`}
                    className="inline-flex h-[26px] items-center rounded-full bg-butter-200 px-3 font-semibold text-foreground transition-colors hover:bg-primary"
                  >
                    {linkedGoal.title}
                  </Link>
                )}

                <span
                  className={cn(
                    'inline-flex h-[26px] items-center gap-1.5 rounded-[13px] px-3 font-semibold',
                    statusStyle.bg,
                    statusStyle.text,
                  )}
                >
                  {course.status === 'completed' ? (
                    <Check className="size-3 stroke-[2.6]" />
                  ) : (
                    <span className={cn('size-1.5 rounded-full', statusStyle.dot)} />
                  )}
                  {statusStyle.label}
                </span>

                {(course.platform || course.total_hours != null) && (
                  <span className="text-ink-muted">
                    {[
                      course.platform,
                      course.total_hours != null
                        ? formatHoursShort(course.total_hours).replace(' ', '')
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
              </div>

              <h1 className="font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[38px] sm:leading-[42px]">
                {course.title}
              </h1>

              {course.description && (
                <p className="max-w-[580px] text-sm leading-[21px] text-ink-muted">
                  {course.description}
                </p>
              )}

              {course.access_url && (
                <a
                  href={course.access_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex w-fit items-center gap-1 text-xs font-semibold text-butter-text underline decoration-butter-text/40 underline-offset-4 transition-colors hover:text-foreground"
                >
                  Acessar curso na plataforma
                  <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to={`/cursos/${course.id}/editar`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80"
            >
              Editar curso
            </Link>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-danger-bg/40 hover:text-danger"
            >
              Excluir
            </button>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {actionError}
          </div>
        )}
      </header>

      {/* Andamento das aulas */}
      <section
        aria-label="Andamento das aulas"
        className="flex flex-col gap-4 rounded-[20px] bg-butter-100 p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] leading-4 font-bold tracking-[0.06em] text-butter-text uppercase">
              ANDAMENTO DAS AULAS
            </span>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
                {course.total_lessons != null
                  ? `${course.completed_lessons} de ${course.total_lessons} aulas`
                  : `${course.completed_lessons} ${course.completed_lessons === 1 ? 'aula concluída' : 'aulas concluídas'}`}
              </span>
              {course.total_lessons != null && (
                <span className="font-heading text-base font-extrabold text-butter-text">
                  {percentage}%
                </span>
              )}
            </div>
            {subtitleParts.length > 0 && (
              <p className="text-xs leading-4.5 text-ink-muted">
                {subtitleParts.join(' · ')}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Diminuir 1 aula concluída"
              disabled={!canDecrement}
              onClick={() => void handleAdjustLessons(-1)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="size-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              disabled={!canIncrement}
              onClick={() => void handleAdjustLessons(1)}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="size-3.5 stroke-[2.4]" />
              1 aula concluída
            </button>
          </div>
        </div>

        {course.total_lessons != null && (
          <div className="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
            <div
              style={{ width: `${percentage}%` }}
              className={cn(
                'h-full rounded-full transition-all duration-300',
                percentage >= 100 ? 'bg-success' : 'bg-butter-600',
              )}
            />
          </div>
        )}
      </section>

      {/* Métricas das sessões */}
      <section
        aria-label="Indicadores do curso"
        className="grid grid-cols-2 gap-6 border-b border-line pb-7 lg:grid-cols-4 lg:divide-x lg:divide-line"
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-ink-muted">Estudado nas sessões</span>
          <span className="font-heading text-[24px] leading-7 font-extrabold text-foreground">
            {formatDurationZeroPaddedHours(sessionSummary.totalMinutes)}
          </span>
          <span className="text-xs text-ink-muted">
            {sessionSummary.sessionCount}{' '}
            {sessionSummary.sessionCount === 1 ? 'sessão' : 'sessões'} ·{' '}
            {sessionSummary.reviewCount}{' '}
            {sessionSummary.reviewCount === 1 ? 'revisão' : 'revisões'}
          </span>
        </div>

        <div className="flex flex-col gap-1 lg:pl-6">
          <span className="text-xs font-medium text-ink-muted">Páginas lidas</span>
          <span className="font-heading text-[24px] leading-7 font-extrabold text-foreground">
            {sessionSummary.pagesRead}
          </span>
          <span className="text-xs text-ink-muted">
            {sessionSummary.pagesRead === 1
              ? 'página registrada'
              : 'páginas registradas'}
          </span>
        </div>

        <div className="flex flex-col gap-1 lg:pl-6">
          <span className="text-xs font-medium text-ink-muted">Vídeos assistidos</span>
          <span className="font-heading text-[24px] leading-7 font-extrabold text-foreground">
            {formatDurationZeroPaddedHours(sessionSummary.videoMinutes)}
          </span>
          <span className="text-xs text-ink-muted">nas sessões</span>
        </div>

        <div className="flex flex-col gap-1 lg:pl-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Questões</span>
            <span className="text-xs font-semibold text-success-text">
              {sessionSummary.accuracyPercent}% acertos
            </span>
          </div>
          <span className="font-heading text-[24px] leading-7 font-extrabold text-foreground">
            {sessionSummary.questionsCorrect} / {sessionSummary.questionsTotal}
          </span>
          <span className="text-xs text-ink-muted">corretas de resolvidas</span>
        </div>
      </section>

      {/* Livros vinculados ao curso */}
      <LinkedBooksSection
        books={linkedBooks}
        isLoading={isLoadingBooks}
        error={booksError}
        emptyDescription="Quando você vincular livros a este curso na sua biblioteca, eles aparecerão aqui."
      />

      {/* Histórico de sessões do curso */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
            Histórico de sessões do curso
          </h2>
          <span className="text-xs text-ink-muted">
            {sessionSummary.sessionCount}{' '}
            {sessionSummary.sessionCount === 1
              ? 'sessão vinculada'
              : 'sessões vinculadas'}{' '}
            · assistir vídeo em sessão não marca aula automaticamente
          </span>
        </div>

        {courseSessions.length === 0 ? (
          <div className="rounded-[20px] border border-border bg-white px-6 py-10 text-center">
            <p className="text-sm font-semibold text-foreground">
              Nenhuma sessão registrada para este curso
            </p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              Quando você registrar sessões de estudo vinculadas a este curso, elas aparecerão aqui.
            </p>
          </div>
        ) : (
          <CompactSessionList
            sessions={courseSessions}
            timezone={profile?.timezone}
          />
        )}
      </section>

      <DeleteCourseModal
        open={isDeleteOpen}
        course={course}
        goalTitle={linkedGoal?.title}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => navigate('/cursos', { replace: true })}
      />
    </div>
  )
}
