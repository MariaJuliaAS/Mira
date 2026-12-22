import { useMemo, useState } from 'react'
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  List,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Target,
  X,
} from 'lucide-react'
import { cn } from 'cn'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useCourses } from '@/features/courses/hooks/useCourses'
import { useGoals } from '@/features/goals/hooks/useGoals'
import { softDeleteActivity, updateActivityStatus } from '../api'
import { ActivityDetailModal } from '../components/ActivityDetailModal'
import { ActivityFormModal } from '../components/ActivityFormModal'
import { RescheduleActivityModal } from '../components/RescheduleActivityModal'
import { WeeklyCalendarView } from '../components/WeeklyCalendarView'
import { WeeklyListView } from '../components/WeeklyListView'
import { useWeekActivities } from '../hooks/useWeekActivities'
import type {
  Activity,
  ActivityPriority,
  ActivityType,
  DisplayActivityStatus,
  PlanningViewMode,
} from '../types'
import {
  ACTIVITY_COLOR_GROUPS,
  ACTIVITY_PRIORITY_OPTIONS,
  ACTIVITY_TYPE_OPTIONS,
  addDays,
  formatWeekRangeLabel,
  getCurrentMinutesInTimezone,
  getDisplayActivityStatus,
  getTodayInTimezone,
  getWeekDays,
} from '../utils'

const STATUS_FILTER_OPTIONS: { value: DisplayActivityStatus; label: string }[] = [
  { value: 'overdue', label: 'Atrasada' },
  { value: 'pending_today', label: 'Pendente (hoje)' },
  { value: 'planned', label: 'Planejada' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'rescheduled', label: 'Reagendada' },
  { value: 'completed', label: 'Concluída' },
  { value: 'cancelled', label: 'Cancelada' },
]

const selectClass =
  'h-9 w-full appearance-none rounded-full border border-border bg-white pr-8 pl-3.5 text-xs font-medium text-foreground outline-none transition-colors hover:border-border-strong focus:border-foreground'

function getInitialViewMode(): PlanningViewMode {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return 'list'
  }
  return 'calendar'
}

export function PlanningPage() {
  const { profile } = useAuth()
  const todayIso = useMemo(
    () => getTodayInTimezone(profile?.timezone),
    [profile?.timezone],
  )
  const currentMinutes = useMemo(
    () => getCurrentMinutesInTimezone(profile?.timezone),
    [profile?.timezone],
  )

  const [anchorDate, setAnchorDate] = useState(todayIso)
  const [viewMode, setViewMode] = useState<PlanningViewMode>(getInitialViewMode)
  const [showFilters, setShowFilters] = useState(false)

  const [search, setSearch] = useState('')
  const [goalFilter, setGoalFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState<ActivityType | ''>('')
  const [priorityFilter, setPriorityFilter] = useState<ActivityPriority | ''>('')
  const [statusFilter, setStatusFilter] = useState<DisplayActivityStatus | ''>('')

  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [popoverAnchorRect, setPopoverAnchorRect] = useState<DOMRect | null>(null)
  const [reschedulingActivity, setReschedulingActivity] = useState<Activity | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [formInitialDate, setFormInitialDate] = useState(todayIso)
  const [isActionBusy, setIsActionBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate])
  const weekStart = weekDays[0].iso
  const weekEnd = weekDays[6].iso
  const weekRangeLabel = useMemo(
    () => formatWeekRangeLabel(weekStart, weekEnd),
    [weekStart, weekEnd],
  )
  const isCurrentWeek = todayIso >= weekStart && todayIso <= weekEnd

  const { activities, setActivities, isLoading, error, refetch } = useWeekActivities(
    weekStart,
    weekEnd,
  )
  const { goals } = useGoals()
  const { courses } = useCourses()

  const goalTitleById = useMemo(
    () => new Map(goals.map((g) => [g.id, g.title])),
    [goals],
  )
  const courseTitleById = useMemo(
    () => new Map(courses.map((c) => [c.id, c.title])),
    [courses],
  )

  const activeFiltersCount = [
    search.trim(),
    goalFilter,
    courseFilter,
    typeFilter,
    priorityFilter,
    statusFilter,
  ].filter(Boolean).length

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase()
    return activities.filter((act) => {
      if (goalFilter && act.goal_id !== goalFilter) return false
      if (courseFilter && act.course_id !== courseFilter) return false
      if (typeFilter && act.activity_type !== typeFilter) return false
      if (priorityFilter && act.priority !== priorityFilter) return false
      if (statusFilter) {
        const displayStatus = getDisplayActivityStatus(act, todayIso)
        if (displayStatus !== statusFilter) return false
      }
      if (query) {
        const matchTitle = act.title.toLowerCase().includes(query)
        const matchDesc = (act.description ?? '').toLowerCase().includes(query)
        if (!matchTitle && !matchDesc) return false
      }
      return true
    })
  }, [
    activities,
    goalFilter,
    courseFilter,
    typeFilter,
    priorityFilter,
    statusFilter,
    search,
    todayIso,
  ])

  const clearFilters = () => {
    setSearch('')
    setGoalFilter('')
    setCourseFilter('')
    setTypeFilter('')
    setPriorityFilter('')
    setStatusFilter('')
  }

  const openCreateModal = (dateIso = todayIso) => {
    setEditingActivity(null)
    setFormInitialDate(dateIso)
    setIsFormOpen(true)
  }

  const openEditModal = (activity: Activity) => {
    setSelectedActivity(null)
    setPopoverAnchorRect(null)
    setEditingActivity(activity)
    setFormInitialDate(activity.scheduled_date)
    setIsFormOpen(true)
  }

  const handleSelectActivity = (activity: Activity, rect: DOMRect) => {
    setSelectedActivity(activity)
    setPopoverAnchorRect(rect)
  }

  const syncActivityInWeek = (updated: Activity) => {
    const inCurrentRange =
      updated.scheduled_date >= weekStart && updated.scheduled_date <= weekEnd
    setActivities((prev) => {
      if (!inCurrentRange) {
        return prev.filter((item) => item.id !== updated.id)
      }
      const exists = prev.some((item) => item.id === updated.id)
      const next = exists
        ? prev.map((item) => (item.id === updated.id ? updated : item))
        : [...prev, updated]
      return [...next].sort((a, b) => {
        if (a.scheduled_date !== b.scheduled_date) {
          return a.scheduled_date.localeCompare(b.scheduled_date)
        }
        return (a.start_time ?? '').localeCompare(b.start_time ?? '')
      })
    })
    setSelectedActivity((prev) =>
      prev?.id === updated.id ? (inCurrentRange ? updated : null) : prev,
    )
  }

  const handleStatusChange = async (
    activity: Activity,
    nextStatus: 'completed' | 'planned' | 'cancelled',
  ) => {
    setIsActionBusy(true)
    setActionError(null)
    try {
      const updated = await updateActivityStatus(activity.id, nextStatus)
      syncActivityInWeek(updated)
      setSelectedActivity(null)
      setPopoverAnchorRect(null)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status da atividade.',
      )
    } finally {
      setIsActionBusy(false)
    }
  }

  const handleDelete = async (activity: Activity) => {
    setIsActionBusy(true)
    setActionError(null)
    try {
      await softDeleteActivity(activity.id)
      setActivities((prev) => prev.filter((item) => item.id !== activity.id))
      setSelectedActivity(null)
      setPopoverAnchorRect(null)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir a atividade.',
      )
    } finally {
      setIsActionBusy(false)
    }
  }

  const totalWeekLabel =
    activities.length === 1
      ? '1 ATIVIDADE NESTA SEMANA'
      : `${activities.length} ATIVIDADES NESTA SEMANA`

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[1192px] flex-col gap-6 overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      {/* Cabeçalho */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] leading-4 font-medium tracking-[0.08em] text-ink-muted uppercase">
            {totalWeekLabel}
          </p>
          <h1 className="font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            Meu planejamento
          </h1>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal(todayIso)}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-primary px-6 text-[15px] leading-5 font-bold text-foreground transition-colors hover:bg-butter-600/80 sm:self-auto"
        >
          <Plus className="size-4 stroke-[2.2]" />
          Adicionar atividade
        </button>
      </header>

      {/* Barra de navegação semanal, legenda e toggle de visão */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-label="Semana anterior"
            onClick={() => setAnchorDate((prev) => addDays(prev, -7))}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-sand-100/70"
          >
            <ChevronLeft className="size-4 stroke-[2]" />
          </button>

          <span className="min-w-[168px] text-center font-heading text-[18px] leading-6 font-extrabold tracking-[-0.02em] text-foreground">
            {weekRangeLabel}
          </span>

          <button
            type="button"
            aria-label="Próxima semana"
            onClick={() => setAnchorDate((prev) => addDays(prev, 7))}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-sand-100/70"
          >
            <ChevronRight className="size-4 stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={() => setAnchorDate(todayIso)}
            disabled={isCurrentWeek}
            className={cn(
              'ml-1 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:cursor-default disabled:opacity-55',
            )}
          >
            <Target className="size-3.5 stroke-[2] text-ink-muted" />
            Semana atual
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {/* Legenda das 4 cores + indicador de prioridade */}
          <div className="hidden items-center gap-3.5 xl:flex">
            {ACTIVITY_COLOR_GROUPS.map((group) => (
              <span
                key={group.id}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted"
              >
                <span className={cn('size-2.5 rounded-[3px]', group.dotClass)} />
                {group.label}
              </span>
            ))}
            <span aria-hidden className="h-3.5 w-px bg-line" />
            <span
              title="Indicador de prioridade (baixa, média ou alta)"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted"
            >
              <Flag className="size-3 stroke-[2.2] text-ink-muted" />
              Prioridade
            </span>
          </div>

          {/* Botão filtros */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={cn(
              'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors',
              showFilters || activeFiltersCount > 0
                ? 'border-foreground bg-sand-100 text-foreground'
                : 'border-border bg-white text-foreground hover:bg-sand-100/70',
            )}
          >
            <SlidersHorizontal className="size-3.5 stroke-[2]" />
            <span>Filtros</span>
            {activeFiltersCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-foreground">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Toggle Calendário | Lista */}
          <div
            role="tablist"
            aria-label="Modo de visualização do planejamento"
            className="inline-flex items-center rounded-full border border-line bg-cream p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              onClick={() => setViewMode('calendar')}
              className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs transition-colors',
                viewMode === 'calendar'
                  ? 'bg-primary font-semibold text-foreground'
                  : 'font-medium text-ink-muted hover:text-foreground',
              )}
            >
              <Calendar className="size-3.5 stroke-[2]" />
              Calendário
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs transition-colors',
                viewMode === 'list'
                  ? 'bg-primary font-semibold text-foreground'
                  : 'font-medium text-ink-muted hover:text-foreground',
              )}
            >
              <List className="size-3.5 stroke-[2]" />
              Lista
            </button>
          </div>
        </div>
      </div>

      {/* Painel de filtros e busca */}
      {showFilters && (
        <div className="flex flex-col gap-3 rounded-[20px] border border-line bg-cream/60 p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative sm:col-span-2 lg:col-span-2">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 stroke-[2] text-ink-subtle"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por título ou observação"
                aria-label="Buscar atividades"
                className="h-9 w-full rounded-full border border-border bg-white pr-3.5 pl-9 text-xs text-foreground outline-none placeholder:text-ink-subtle focus:border-foreground"
              />
            </div>

            <div className="relative">
              <select
                value={goalFilter}
                onChange={(e) => setGoalFilter(e.target.value)}
                aria-label="Filtrar por objetivo"
                className={selectClass}
              >
                <option value="">Todos os objetivos</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-subtle"
              />
            </div>

            <div className="relative">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filtrar por curso"
                className={selectClass}
              >
                <option value="">Todos os cursos</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-subtle"
              />
            </div>

            <div className="relative">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as ActivityType | '')}
                aria-label="Filtrar por tipo"
                className={selectClass}
              >
                <option value="">Todos os tipos</option>
                {ACTIVITY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-subtle"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <select
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as ActivityPriority | '')
                  }
                  aria-label="Filtrar por prioridade"
                  className={selectClass}
                >
                  <option value="">Prioridade</option>
                  {ACTIVITY_PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-subtle"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as DisplayActivityStatus | '')
                  }
                  aria-label="Filtrar por status"
                  className={selectClass}
                >
                  <option value="">Status</option>
                  {STATUS_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-subtle"
                />
              </div>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
              <span>
                Exibindo {filteredActivities.length} de {activities.length} atividades nesta
                semana
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-foreground hover:opacity-75"
              >
                <X className="size-3.5" />
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      )}

      {/* Alertas de erro */}
      {(error || actionError) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-danger-bg px-5 py-4 text-sm text-danger"
        >
          <span>{error ?? actionError}</span>
          {error && (
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-danger/30 bg-white px-4 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg"
            >
              <RefreshCw className="size-3.5" />
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {/* Conteúdo principal */}
      {isLoading ? (
        <div
          aria-label="Carregando planejamento"
          className="h-[540px] animate-pulse rounded-[24px] border border-line bg-sand-100/50"
        />
      ) : activeFiltersCount > 0 && filteredActivities.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[24px] border border-border bg-white px-6 py-16 text-center">
          <p className="font-heading text-lg font-extrabold text-foreground">
            Nenhuma atividade encontrada com esses filtros
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Tente ajustar os filtros ou cadastrar uma nova atividade para esta semana.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/70"
          >
            Limpar filtros
          </button>
        </div>
      ) : viewMode === 'calendar' ? (
        <WeeklyCalendarView
          weekDays={weekDays}
          activities={filteredActivities}
          todayIso={todayIso}
          currentMinutes={currentMinutes}
          selectedActivityId={selectedActivity?.id ?? null}
          onSelectActivity={handleSelectActivity}
        />
      ) : (
        <WeeklyListView
          weekDays={weekDays}
          activities={filteredActivities}
          todayIso={todayIso}
          goalTitleById={goalTitleById}
          courseTitleById={courseTitleById}
          onSelectActivity={handleSelectActivity}
          onAddForDate={(dateIso) => openCreateModal(dateIso)}
        />
      )}

      {/* Popover flutuante ancorado ao lado da atividade */}
      <ActivityDetailModal
        open={Boolean(selectedActivity)}
        activity={selectedActivity}
        anchorRect={popoverAnchorRect}
        todayIso={todayIso}
        goalTitle={
          selectedActivity?.goal_id
            ? (goalTitleById.get(selectedActivity.goal_id) ?? null)
            : null
        }
        courseTitle={
          selectedActivity?.course_id
            ? (courseTitleById.get(selectedActivity.course_id) ?? null)
            : null
        }
        isBusy={isActionBusy}
        onClose={() => {
          setSelectedActivity(null)
          setPopoverAnchorRect(null)
        }}
        onComplete={(act) => void handleStatusChange(act, 'completed')}
        onReopen={(act) => void handleStatusChange(act, 'planned')}
        onReschedule={(act) => {
          setSelectedActivity(null)
          setPopoverAnchorRect(null)
          setReschedulingActivity(act)
        }}
        onEdit={openEditModal}
        onCancel={(act) => void handleStatusChange(act, 'cancelled')}
        onDelete={(act) => void handleDelete(act)}
      />

      {/* Modal de criação e edição de atividade */}
      <ActivityFormModal
        open={isFormOpen}
        activity={editingActivity}
        initialDate={formInitialDate}
        goals={goals}
        courses={courses}
        onClose={() => {
          setIsFormOpen(false)
          setEditingActivity(null)
        }}
        onSaved={syncActivityInWeek}
      />

      {/* Modal de reagendamento / cancelamento */}
      <RescheduleActivityModal
        open={Boolean(reschedulingActivity)}
        activity={reschedulingActivity}
        todayIso={todayIso}
        onClose={() => setReschedulingActivity(null)}
        onUpdated={syncActivityInWeek}
      />
    </div>
  )
}
