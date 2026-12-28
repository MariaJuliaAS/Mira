import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Check,
  ChevronLeft,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { cn } from 'cn'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useGoalCourses } from '@/features/courses/hooks/useGoalCourses'
import {
  computeCoursePercentage,
  COURSE_STATUS_CONFIG,
} from '@/features/courses/utils'
import { listBooksByGoal } from '@/features/library/api'
import { LinkedBooksSection } from '@/features/library/components/LinkedBooksSection'
import type { Book } from '@/features/library/types'
import {
  softDeleteActivity,
  updateActivityStatus,
} from '@/features/planning/api'
import { ActivityDetailModal } from '@/features/planning/components/ActivityDetailModal'
import { ActivityFormModal } from '@/features/planning/components/ActivityFormModal'
import { ActivityStatusBadge } from '@/features/planning/components/ActivityStatusBadge'
import { RescheduleActivityModal } from '@/features/planning/components/RescheduleActivityModal'
import { useGoalActivities } from '@/features/planning/hooks/useGoalActivities'
import type { Activity } from '@/features/planning/types'
import {
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_TYPE_LABELS,
  formatDayMonthPt,
  formatDurationPt,
  formatTimeShort,
  getDisplayActivityStatus,
  getTodayInTimezone,
  isOpenActivityStatus,
  parseIsoDate,
} from '@/features/planning/utils'
import { formatWeekdayShortPt } from '@/lib/date'
import { CompactSessionList } from '@/features/sessions/components/CompactSessionList'
import { useGoalSessions } from '@/features/sessions/hooks/useEntitySessions'
import {
  buildLastEightWeeksRhythm,
  formatDurationZeroPaddedHours,
  summarizeSessions,
} from '@/features/sessions/utils'
import { updateGoalStatus } from '../api'
import { ArchiveGoalModal } from '../components/ArchiveGoalModal'
import { CategoryIcon } from '../components/CategoryIcon'
import { DeleteGoalModal } from '../components/DeleteGoalModal'
import { EditGoalModal } from '../components/EditGoalModal'
import { useGoal } from '../hooks/useGoal'
import type { GoalStatus } from '../types'
import {
  formatGoalDeadline,
  GOAL_STATUS_CONFIG,
} from '../utils'

type GoalActivityFilter = 'open' | 'completed' | 'all'
const INITIAL_VISIBLE_ACTIVITIES = 5

export function GoalDetailPage() {
  const { goalId } = useParams<{ goalId: string }>()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { goal, setGoal, isLoading, error, refetch } = useGoal(goalId)
  const { courses: linkedCourses } = useGoalCourses(goalId)
  const {
    activities: goalActivities,
    setActivities: setGoalActivities,
    isLoading: isLoadingActivities,
    error: activitiesError,
    refetch: refetchActivities,
  } = useGoalActivities(goalId)
  const { sessions: goalSessions } = useGoalSessions(goalId)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [selectedActivity, setSelectedActivity] = useState<{
    activity: Activity
    anchorRect: DOMRect | null
  } | null>(null)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [reschedulingActivity, setReschedulingActivity] = useState<Activity | null>(null)
  const [isActivityBusy, setIsActivityBusy] = useState(false)
  const [activityFilter, setActivityFilter] = useState<GoalActivityFilter>('open')
  const [showAllActivities, setShowAllActivities] = useState(false)
  const [linkedBooks, setLinkedBooks] = useState<Book[]>([])
  const [isLoadingBooks, setIsLoadingBooks] = useState(Boolean(goalId))
  const [booksError, setBooksError] = useState<string | null>(null)

  useEffect(() => {
    if (!goalId) return
    let cancelled = false

    async function loadBooks(id: string) {
      try {
        const data = await listBooksByGoal(id)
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

    void loadBooks(goalId)
    return () => {
      cancelled = true
    }
  }, [goalId])

  const todayIso = useMemo(
    () => getTodayInTimezone(profile?.timezone),
    [profile?.timezone],
  )
  const sessionSummary = useMemo(
    () => summarizeSessions(goalSessions),
    [goalSessions],
  )
  const weeklyRhythm = useMemo(
    () => buildLastEightWeeksRhythm(goalSessions, todayIso),
    [goalSessions, todayIso],
  )
  const courseTitleById = useMemo(
    () => new Map(linkedCourses.map((c) => [c.id, c.title])),
    [linkedCourses],
  )

  const sortedActivities = useMemo(() => {
    return [...goalActivities].sort((a, b) => {
      const aOpen = isOpenActivityStatus(a.status)
      const bOpen = isOpenActivityStatus(b.status)
      if (aOpen !== bOpen) return aOpen ? -1 : 1
      if (aOpen) {
        if (a.scheduled_date !== b.scheduled_date) {
          return a.scheduled_date.localeCompare(b.scheduled_date)
        }
        return (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99')
      }
      return b.scheduled_date.localeCompare(a.scheduled_date)
    })
  }, [goalActivities])

  const completedActivitiesCount = useMemo(
    () => goalActivities.filter((a) => a.status === 'completed').length,
    [goalActivities],
  )
  const openActivitiesCount = useMemo(
    () => goalActivities.filter((a) => isOpenActivityStatus(a.status)).length,
    [goalActivities],
  )
  const activeActivitiesTotal = completedActivitiesCount + openActivitiesCount

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'open') {
      return sortedActivities.filter((a) => isOpenActivityStatus(a.status))
    }
    if (activityFilter === 'completed') {
      return sortedActivities.filter((a) => a.status === 'completed')
    }
    return sortedActivities
  }, [sortedActivities, activityFilter])

  const visibleActivities = showAllActivities
    ? filteredActivities
    : filteredActivities.slice(0, INITIAL_VISIBLE_ACTIVITIES)

  const handleActivityStatusChange = async (
    activity: Activity,
    nextStatus: 'completed' | 'planned' | 'cancelled',
  ) => {
    setIsActivityBusy(true)
    setActionError(null)
    try {
      const updated = await updateActivityStatus(activity.id, nextStatus)
      setGoalActivities((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setSelectedActivity((prev) =>
        prev && prev.activity.id === updated.id
          ? { ...prev, activity: updated }
          : prev,
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a atividade.',
      )
    } finally {
      setIsActivityBusy(false)
    }
  }

  const handleDeleteActivity = async (activity: Activity) => {
    setIsActivityBusy(true)
    setActionError(null)
    try {
      await softDeleteActivity(activity.id)
      setGoalActivities((prev) => prev.filter((item) => item.id !== activity.id))
      setSelectedActivity(null)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir a atividade.',
      )
    } finally {
      setIsActivityBusy(false)
    }
  }

  const handleStatusChange = async (nextStatus: GoalStatus) => {
    if (!goal) return
    setIsUpdatingStatus(true)
    setActionError(null)
    try {
      const updated = await updateGoalStatus(goal.id, nextStatus)
      setGoal(updated)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status do objetivo.',
      )
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-7 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="h-5 w-48 animate-pulse rounded bg-sand-100" />
        <div className="h-12 w-80 animate-pulse rounded-xl bg-sand-100" />
        <div className="h-28 w-full animate-pulse rounded-[20px] bg-butter-100/70" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-[20px] bg-sand-100/60 lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-[20px] bg-sand-100/60" />
        </div>
      </div>
    )
  }

  if (error || !goal) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col items-start gap-4 px-6 py-10 md:px-10 lg:px-14">
        <Link
          to="/objetivos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Voltar para Meus objetivos
        </Link>
        <div className="w-full rounded-[24px] border border-border bg-white p-8">
          <h1 className="font-heading text-2xl font-extrabold text-foreground">
            {error ? 'Não foi possível carregar este objetivo' : 'Objetivo não encontrado'}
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

  const statusStyle = GOAL_STATUS_CONFIG[goal.status]
  const deadline = formatGoalDeadline(goal.target_date)
  const completedCoursesCount = linkedCourses.filter(
    (c) => c.status === 'completed',
  ).length
  const inProgressCoursesCount = linkedCourses.filter(
    (c) => c.status === 'in_progress',
  ).length

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-9 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      <header className="flex flex-col gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[13px] leading-4 text-ink-muted"
        >
          <Link
            to="/objetivos"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" />
            Meus objetivos
          </Link>
          <span aria-hidden>/</span>
          <span className="truncate font-semibold text-foreground">{goal.title}</span>
        </nav>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[13px] leading-4">
              {goal.category && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
                    <CategoryIcon
                      category={goal.category}
                      className="size-3.5 shrink-0 stroke-[1.9] text-butter-text"
                    />
                    {goal.category}
                  </span>
                  <span aria-hidden className="text-border-strong">
                    ·
                  </span>
                </>
              )}

              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  statusStyle.text,
                )}
              >
                {goal.status === 'completed' ? (
                  <Check className="size-3.5 stroke-[2.5]" />
                ) : (
                  <span className={cn('size-1.5 rounded-full', statusStyle.dot)} />
                )}
                {statusStyle.label}
              </span>

              <span aria-hidden className="text-border-strong">
                ·
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 shrink-0 stroke-[1.9] text-ink-muted" />
                {deadline ? (
                  <>
                    <span className="font-semibold text-foreground">
                      {deadline.dateLabel}
                    </span>
                    <span
                      className={cn(
                        deadline.isUrgent
                          ? 'font-medium text-danger'
                          : 'text-ink-muted',
                      )}
                    >
                      · {deadline.remainingLabel}
                    </span>
                  </>
                ) : (
                  <span className="text-ink-muted">Sem prazo definido</span>
                )}
              </span>
            </div>

            <h1 className="font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
              {goal.title}
            </h1>

            {goal.description && (
              <p className="max-w-[640px] text-[15px] leading-[22px] text-ink-muted">
                {goal.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {goal.status === 'active' && (
              <>
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => void handleStatusChange('completed')}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-success-text transition-colors hover:border-success/50 hover:bg-success-bg/50 disabled:opacity-50"
                >
                  <Check className="size-4 stroke-[2.2]" />
                  Concluir
                </button>
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => void handleStatusChange('paused')}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
                >
                  <Pause className="size-3.5 stroke-[2]" />
                  Pausar
                </button>
              </>
            )}

            {goal.status === 'paused' && (
              <>
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => void handleStatusChange('active')}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-success-text transition-colors hover:border-success/50 hover:bg-success-bg/50 disabled:opacity-50"
                >
                  <Play className="size-3.5 stroke-[2]" />
                  Retomar
                </button>
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => void handleStatusChange('completed')}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
                >
                  <Check className="size-4 stroke-[2.2]" />
                  Concluir
                </button>
              </>
            )}

            {goal.status === 'completed' && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleStatusChange('active')}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
              >
                <RotateCcw className="size-3.5 stroke-[2]" />
                Reabrir
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80"
            >
              <Pencil className="size-3.5 stroke-[2]" />
              Editar objetivo
            </button>

            {goal.status === 'archived' ? (
              <button
                type="button"
                onClick={() => void handleStatusChange('active')}
                disabled={isUpdatingStatus}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80 disabled:opacity-50"
              >
                <ArchiveRestore className="size-4 stroke-[1.9]" />
                {isUpdatingStatus ? 'Desarquivando...' : 'Desarquivar'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsArchiveOpen(true)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80"
              >
                <Archive className="size-4 stroke-[1.9]" />
                Arquivar
              </button>
            )}

            <button
              type="button"
              title="Excluir objetivo"
              aria-label="Excluir objetivo"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger-bg/50"
            >
              <Trash2 className="size-4 stroke-[1.9]" />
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

      {/* KPI highlight strip */}
      <section aria-label="Resumo do objetivo" className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-6 rounded-[20px] bg-butter-100 px-6 py-5 lg:grid-cols-4 lg:divide-x lg:divide-border/60">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Tempo dedicado</span>
            <span className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
              {formatDurationZeroPaddedHours(sessionSummary.totalMinutes)}
            </span>
            <span className="text-xs text-ink-muted">
              em {sessionSummary.sessionCount}{' '}
              {sessionSummary.sessionCount === 1 ? 'sessão' : 'sessões'}
            </span>
          </div>

          <div className="flex flex-col gap-1 lg:pl-6">
            <span className="text-xs font-medium text-ink-muted">Cursos</span>
            <span className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
              {linkedCourses.length}
            </span>
            <span className="text-xs text-ink-muted">
              {completedCoursesCount}{' '}
              {completedCoursesCount === 1 ? 'concluído' : 'concluídos'} ·{' '}
              {inProgressCoursesCount} em curso
            </span>
          </div>

          <div className="flex flex-col gap-1 lg:pl-6">
            <span className="text-xs font-medium text-ink-muted">Atividades</span>
            <span className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
              {completedActivitiesCount} / {activeActivitiesTotal}
            </span>
            <span className="text-xs text-ink-muted">
              {completedActivitiesCount}{' '}
              {completedActivitiesCount === 1 ? 'concluída' : 'concluídas'} ·{' '}
              {openActivitiesCount}{' '}
              {openActivitiesCount === 1 ? 'pendente' : 'pendentes'}
            </span>
          </div>

          <div className="flex flex-col gap-1 lg:pl-6">
            <span className="text-xs font-medium text-ink-muted">Revisões</span>
            <span className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
              {sessionSummary.reviewCount}
            </span>
            <span className="text-xs text-ink-muted">
              {sessionSummary.reviewCount === 1
                ? 'sessão de revisão'
                : 'sessões de revisão'}
            </span>
          </div>
        </div>

        {/* Secondary study metrics */}
        <div className="grid grid-cols-1 gap-6 border-b border-line pb-6 md:grid-cols-3 md:divide-x md:divide-line">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Páginas lidas</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-[22px] leading-7 font-extrabold text-foreground">
                {sessionSummary.pagesRead}
              </span>
              <span className="text-xs text-ink-muted">
                {sessionSummary.pagesRead === 1 ? 'página' : 'páginas'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 md:pl-6">
            <span className="text-xs font-medium text-ink-muted">Vídeos assistidos</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-[22px] leading-7 font-extrabold text-foreground">
                {formatDurationZeroPaddedHours(sessionSummary.videoMinutes)}
              </span>
              <span className="text-xs text-ink-muted">em aulas</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 md:pl-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-muted">
                Questões neste objetivo
              </span>
              <span className="text-xs font-semibold text-foreground">
                {sessionSummary.accuracyPercent}% de acertos
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-[22px] leading-7 font-extrabold text-foreground">
                {sessionSummary.questionsCorrect}
              </span>
              <span className="text-xs text-ink-muted">
                corretas de {sessionSummary.questionsTotal} resolvidas
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
              <div
                style={{ width: `${sessionSummary.accuracyPercent}%` }}
                className="h-full rounded-full bg-success transition-all"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Activities + Courses columns */}
      <section className="grid grid-cols-1 gap-9 lg:grid-cols-[1.65fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
              Atividades planejadas
            </h2>
            <span className="text-xs text-ink-muted">
              {openActivitiesCount} em aberto · {completedActivitiesCount}{' '}
              {completedActivitiesCount === 1 ? 'concluída' : 'concluídas'}
            </span>
          </div>

          {isLoadingActivities ? (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[58px] animate-pulse rounded-[12px] bg-sand-100/60"
                />
              ))}
            </div>
          ) : activitiesError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-danger-bg px-5 py-4 text-sm text-danger"
            >
              <span>{activitiesError}</span>
              <button
                type="button"
                onClick={() => void refetchActivities()}
                className="cursor-pointer rounded-full border border-danger/30 bg-white px-4 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg"
              >
                Tentar novamente
              </button>
            </div>
          ) : sortedActivities.length === 0 ? (
            <div className="rounded-[20px] border border-border bg-white px-6 py-10 text-center">
              <p className="text-sm font-semibold text-foreground">
                Nenhuma atividade vinculada ainda
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                As atividades do seu planejamento conectadas a este objetivo aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                role="tablist"
                aria-label="Filtrar atividades do objetivo"
                className="flex flex-wrap items-center gap-1.5"
              >
                {(
                  [
                    { id: 'open', label: 'Em aberto', count: openActivitiesCount },
                    {
                      id: 'completed',
                      label: 'Concluídas',
                      count: completedActivitiesCount,
                    },
                    { id: 'all', label: 'Todas', count: goalActivities.length },
                  ] as const
                ).map((tab) => {
                  const isSelected = activityFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => {
                        setActivityFilter(tab.id)
                        setShowAllActivities(false)
                      }}
                      className={cn(
                        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs leading-4 transition-colors',
                        isSelected
                          ? 'bg-primary font-semibold text-foreground'
                          : 'font-medium text-ink-muted hover:bg-sand-100/80 hover:text-foreground',
                      )}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={cn(
                          'text-[11px] font-semibold',
                          isSelected ? 'text-foreground/80' : 'text-ink-subtle',
                        )}
                      >
                        {tab.count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {filteredActivities.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  {activityFilter === 'open'
                    ? 'Nenhuma atividade em aberto neste objetivo.'
                    : 'Nenhuma atividade concluída ainda.'}
                </p>
              ) : (
                <>
                  <div className="flex flex-col divide-y divide-line-soft">
                    {visibleActivities.map((act) => {
                      const dateObj = parseIsoDate(act.scheduled_date)
                      const weekdayLabel = formatWeekdayShortPt(
                        dateObj.getUTCDay(),
                        'upper',
                      )
                      const dayMonthLabel = formatDayMonthPt(act.scheduled_date)
                      const displayStatus = getDisplayActivityStatus(act, todayIso)
                      const colorGroup =
                        ACTIVITY_COLOR_GROUP_MAP[
                          ACTIVITY_COLOR_GROUP_BY_TYPE[act.activity_type]
                        ]
                      const timeLabel = formatTimeShort(act.start_time)
                      const durationLabel = formatDurationPt(act.estimated_minutes)
                      const courseTitle = act.course_id
                        ? courseTitleById.get(act.course_id)
                        : null
                      const isToday = act.scheduled_date === todayIso

                      const metaParts = [ACTIVITY_TYPE_LABELS[act.activity_type]]
                      if (timeLabel) metaParts.push(timeLabel)
                      if (durationLabel) metaParts.push(durationLabel)
                      if (courseTitle) metaParts.push(courseTitle)

                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={(e) =>
                            setSelectedActivity({
                              activity: act,
                              anchorRect: e.currentTarget.getBoundingClientRect(),
                            })
                          }
                          className={cn(
                            'group flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors first:pt-1 last:pb-1 hover:bg-sand-100/45 sm:-mx-2 sm:rounded-[12px] sm:px-2',
                            act.status === 'cancelled' && 'opacity-65',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span
                              aria-hidden
                              className={cn(
                                'h-9 w-1 shrink-0 rounded-full',
                                colorGroup.dotClass,
                              )}
                            />

                            <div className="w-[60px] shrink-0">
                              <span
                                className={cn(
                                  'block text-[10px] leading-3.5 font-semibold tracking-[0.06em] uppercase',
                                  isToday ? 'text-butter-text' : 'text-ink-subtle',
                                )}
                              >
                                {isToday ? 'HOJE' : weekdayLabel}
                              </span>
                              <span className="block text-xs leading-4 font-bold text-foreground">
                                {dayMonthLabel}
                              </span>
                            </div>

                            <div className="min-w-0">
                              <p
                                className={cn(
                                  'truncate text-[15px] leading-5 font-semibold text-foreground',
                                  act.status === 'cancelled' && 'line-through',
                                )}
                              >
                                {act.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs leading-4 text-ink-muted">
                                {metaParts.join(' · ')}
                              </p>
                            </div>
                          </div>

                          <ActivityStatusBadge status={displayStatus} />
                        </button>
                      )
                    })}
                  </div>

                  {filteredActivities.length > INITIAL_VISIBLE_ACTIVITIES && (
                    <button
                      type="button"
                      onClick={() => setShowAllActivities((prev) => !prev)}
                      className="mt-1 inline-flex h-9 cursor-pointer items-center self-start rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70"
                    >
                      {showAllActivities
                        ? 'Mostrar menos'
                        : `Ver todas (${filteredActivities.length})`}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:border-l lg:border-line lg:pl-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
              Cursos
            </h2>
            <span className="text-xs text-ink-muted">
              {linkedCourses.length}{' '}
              {linkedCourses.length === 1 ? 'vinculado' : 'vinculados'}
            </span>
          </div>

          {linkedCourses.length === 0 ? (
            <div className="rounded-[20px] border border-border bg-white px-5 py-8 text-center">
              <p className="text-sm font-semibold text-foreground">
                Nenhum curso vinculado
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Os cursos associados a este objetivo aparecerão aqui com seu progresso.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-line-soft">
              {linkedCourses.map((course) => {
                const isCompleted = course.status === 'completed'
                const percentage = isCompleted
                  ? 100
                  : computeCoursePercentage(
                      course.completed_lessons,
                      course.total_lessons,
                    )
                const progressLabel =
                  course.total_lessons != null
                    ? `${percentage}%`
                    : COURSE_STATUS_CONFIG[course.status].label

                const metaParts: string[] = []
                if (course.platform) metaParts.push(course.platform)
                if (isCompleted && course.total_lessons != null) {
                  metaParts.push(`Concluído (${course.total_lessons} aulas)`)
                } else if (course.total_lessons != null) {
                  metaParts.push(
                    `${course.completed_lessons} de ${course.total_lessons} aulas`,
                  )
                }

                return (
                  <Link
                    key={course.id}
                    to={`/cursos/${course.id}`}
                    className="group flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[15px] leading-5 font-bold text-foreground transition-opacity group-hover:opacity-75">
                        {course.title}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-foreground">
                        {progressLabel}
                      </span>
                    </div>

                    {metaParts.length > 0 && (
                      <span className="text-xs leading-4 text-ink-muted">
                        {metaParts.join(' · ')}
                      </span>
                    )}

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                      <div
                        style={{ width: `${percentage}%` }}
                        className={cn(
                          'h-full rounded-full transition-all',
                          isCompleted || percentage >= 100
                            ? 'bg-success'
                            : 'bg-butter-600',
                        )}
                      />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          <div className="rounded-[16px] bg-sand-100/75 px-4 py-3.5 text-xs leading-[18px] text-ink-muted">
            Os dados de leitura, vídeos e questões acima mostram apenas o que você registrou nas
            sessões deste objetivo. Se um campo ficar em branco, ele não entra na conta.
          </div>
        </div>
      </section>

      {/* Weekly rhythm */}
      <section className="flex flex-col gap-5 border-t border-line pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
              Seu ritmo ao longo das semanas
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Média de {formatDurationZeroPaddedHours(weeklyRhythm.averageMinutesPerWeek)}{' '}
              por semana · esta semana você já fez{' '}
              <span className="font-semibold text-foreground">
                {formatDurationZeroPaddedHours(weeklyRhythm.currentWeekMinutes)}
              </span>
            </p>
          </div>
          <span className="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
            ÚLTIMAS 8 SEMANAS
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {weeklyRhythm.buckets.map((bucket) => {
            const barHeightPx =
              weeklyRhythm.maxMinutes > 0 && bucket.minutes > 0
                ? Math.max(12, Math.round((bucket.minutes / weeklyRhythm.maxMinutes) * 80))
                : 12
            return (
              <div key={bucket.weekStart} className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-medium text-ink-subtle">
                  {formatDurationZeroPaddedHours(bucket.minutes)}
                </span>
                <div className="flex h-20 w-full items-end">
                  <div
                    style={{ height: `${barHeightPx}px` }}
                    className={cn(
                      'w-full rounded-[8px] transition-all',
                      bucket.isCurrent
                        ? bucket.minutes > 0
                          ? 'bg-butter-600'
                          : 'bg-butter-500/80'
                        : bucket.minutes > 0
                          ? 'bg-butter-500'
                          : 'bg-butter-150',
                    )}
                  />
                </div>
                <span
                  className={cn(
                    'text-[11px]',
                    bucket.isCurrent ? 'font-bold text-foreground' : 'text-ink-muted',
                  )}
                >
                  {bucket.label}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Linked books */}
      <LinkedBooksSection
        books={linkedBooks}
        isLoading={isLoadingBooks}
        error={booksError}
        emptyDescription="Quando você vincular livros a este objetivo na sua biblioteca, eles aparecerão aqui."
        className="border-t border-line pt-8"
      />

      {/* Session history */}
      <section className="flex flex-col gap-4 border-t border-line pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.03em] text-foreground">
            Histórico de sessões
          </h2>
          <span className="text-xs font-semibold text-ink-muted">
            {sessionSummary.sessionCount}{' '}
            {sessionSummary.sessionCount === 1
              ? 'sessão registrada'
              : 'sessões registradas'}
          </span>
        </div>

        {goalSessions.length === 0 ? (
          <div className="rounded-[20px] border border-border bg-white px-6 py-10 text-center">
            <p className="text-sm font-semibold text-foreground">
              Nenhuma sessão registrada para este objetivo
            </p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              Assim que você concluir sessões de estudo vinculadas a este objetivo, o histórico
              aparecerá aqui.
            </p>
          </div>
        ) : (
          <CompactSessionList
            sessions={goalSessions}
            timezone={profile?.timezone}
            courseTitleById={courseTitleById}
          />
        )}
      </section>

      <EditGoalModal
        open={isEditOpen}
        goal={goal}
        onClose={() => setIsEditOpen(false)}
        onUpdated={(updated) => setGoal(updated)}
        onRequestArchive={() => {
          setIsEditOpen(false)
          setIsArchiveOpen(true)
        }}
      />

      <ArchiveGoalModal
        open={isArchiveOpen}
        goal={goal}
        onClose={() => setIsArchiveOpen(false)}
        onArchived={(updated) => setGoal(updated)}
      />

      <DeleteGoalModal
        open={isDeleteOpen}
        goal={goal}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => navigate('/objetivos', { replace: true })}
      />

      <ActivityDetailModal
        open={Boolean(selectedActivity)}
        activity={selectedActivity?.activity ?? null}
        anchorRect={selectedActivity?.anchorRect ?? null}
        todayIso={todayIso}
        goalTitle={goal.title}
        courseTitle={
          selectedActivity?.activity.course_id
            ? courseTitleById.get(selectedActivity.activity.course_id) ?? null
            : null
        }
        isBusy={isActivityBusy}
        onClose={() => setSelectedActivity(null)}
        onComplete={(act) => void handleActivityStatusChange(act, 'completed')}
        onReopen={(act) => void handleActivityStatusChange(act, 'planned')}
        onCancel={(act) => void handleActivityStatusChange(act, 'cancelled')}
        onDelete={(act) => void handleDeleteActivity(act)}
        onReschedule={(act) => {
          setSelectedActivity(null)
          setReschedulingActivity(act)
        }}
        onEdit={(act) => {
          setSelectedActivity(null)
          setEditingActivity(act)
        }}
      />

      <ActivityFormModal
        open={Boolean(editingActivity)}
        activity={editingActivity}
        initialDate={editingActivity?.scheduled_date ?? todayIso}
        goals={[goal]}
        courses={linkedCourses}
        onClose={() => setEditingActivity(null)}
        onSaved={(saved) => {
          setGoalActivities((prev) =>
            saved.goal_id === goal.id
              ? prev.map((item) => (item.id === saved.id ? saved : item))
              : prev.filter((item) => item.id !== saved.id),
          )
        }}
      />

      <RescheduleActivityModal
        open={Boolean(reschedulingActivity)}
        activity={reschedulingActivity}
        todayIso={todayIso}
        onClose={() => setReschedulingActivity(null)}
        onUpdated={(updated) => {
          setGoalActivities((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          )
        }}
      />
    </div>
  )
}
