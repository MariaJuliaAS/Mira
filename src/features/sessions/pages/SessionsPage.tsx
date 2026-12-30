import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ChevronDown,
  Play,
  RefreshCw,
  Search,
  Timer,
  X,
} from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  getTodayInTimezone,
} from '@/features/planning/utils'
import { useSessionsData } from '../hooks/useSessionsData'
import type { StudySession, StudySessionPeriodFilter } from '../types'
import {
  computeAccuracyPercent,
  formatBreadcrumbDatePt,
  formatDurationCompact,
  formatDurationZeroPaddedHours,
  formatGroupDatePt,
  formatTimeInTimezone,
  getPeriodStartDate,
  getWeekBoundsForDate,
  PERIOD_FILTER_OPTIONS,
} from '../utils'

const PAGE_SIZE = 10

const selectClass =
  'h-10 w-full appearance-none truncate rounded-full border border-border bg-white pr-9 pl-4 text-xs font-medium text-foreground outline-none transition-colors hover:border-border-strong focus:border-foreground'

export function SessionsPage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const todayIso = useMemo(
    () => getTodayInTimezone(profile?.timezone),
    [profile?.timezone],
  )

  const { sessions, activeSession, studyGoals, lookup, isLoading, error, refetch } =
    useSessionsData()

  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<StudySessionPeriodFilter>('90d')
  const [goalFilter, setGoalFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [onlyReviews, setOnlyReviews] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Indicadores da semana atual (sempre considerando a semana de todayIso)
  const weekStats = useMemo(() => {
    const { weekStart, weekEnd } = getWeekBoundsForDate(todayIso)
    const inWeek = sessions.filter(
      (s) => s.session_date >= weekStart && s.session_date <= weekEnd,
    )
    const totalMinutes = inWeek.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0)
    return {
      totalMinutes,
      count: inWeek.length,
    }
  }, [sessions, todayIso])

  // Filtros aplicados
  const periodStart = useMemo(
    () => getPeriodStartDate(period, todayIso),
    [period, todayIso],
  )

  const periodSessions = useMemo(() => {
    if (!periodStart) return sessions
    return sessions.filter((s) => s.session_date >= periodStart)
  }, [sessions, periodStart])

  const periodStats = useMemo(() => {
    const totalMinutes = periodSessions.reduce(
      (acc, s) => acc + (s.duration_minutes ?? 0),
      0,
    )
    const count = periodSessions.length
    const avgMinutes = count > 0 ? Math.round(totalMinutes / count) : 0
    const reviewCount = periodSessions.filter((s) => s.is_review).length
    const reviewPercent = count > 0 ? Math.round((reviewCount / count) * 100) : 0
    return { totalMinutes, count, avgMinutes, reviewPercent }
  }, [periodSessions])

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase()
    return periodSessions.filter((s) => {
      if (goalFilter && s.goal_id !== goalFilter) return false
      if (courseFilter && s.course_id !== courseFilter) return false
      if (onlyReviews && !s.is_review) return false
      if (query) {
        const goalTitle = s.goal_id
          ? (lookup.goalsById.get(s.goal_id)?.title ?? '')
          : ''
        const courseTitle = s.course_id
          ? (lookup.coursesById.get(s.course_id)?.title ?? '')
          : ''
        const activityTitle = s.activity_id
          ? (lookup.activitiesById.get(s.activity_id)?.title ?? '')
          : ''
        const haystack = [
          s.content_topic ?? '',
          s.notes ?? '',
          goalTitle,
          courseTitle,
          activityTitle,
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [periodSessions, goalFilter, courseFilter, onlyReviews, search, lookup])

  const visibleSessions = useMemo(
    () => filteredSessions.slice(0, visibleCount),
    [filteredSessions, visibleCount],
  )

  const groupedDays = useMemo(() => {
    const map = new Map<string, StudySession[]>()
    for (const s of visibleSessions) {
      const list = map.get(s.session_date) ?? []
      list.push(s)
      map.set(s.session_date, list)
    }
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      items,
      totalMinutes: items.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0),
    }))
  }, [visibleSessions])

  // Opções de filtros (objetivos e cursos ativos ou já referenciados)
  const filterGoals = useMemo(() => {
    const usedIds = new Set(sessions.map((s) => s.goal_id).filter(Boolean))
    return lookup.goalsList.filter(
      (g) => g.deleted_at === null || usedIds.has(g.id),
    )
  }, [lookup.goalsList, sessions])

  const filterCourses = useMemo(() => {
    const usedIds = new Set(sessions.map((s) => s.course_id).filter(Boolean))
    const base = lookup.coursesList.filter(
      (c) => c.deleted_at === null || usedIds.has(c.id),
    )
    if (!goalFilter) return base
    return base.filter((c) => c.goal_id === goalFilter)
  }, [lookup.coursesList, sessions, goalFilter])

  const hasActiveFilters =
    search.trim() !== '' ||
    period !== '90d' ||
    goalFilter !== '' ||
    courseFilter !== '' ||
    onlyReviews

  const handleClearFilters = () => {
    setSearch('')
    setPeriod('90d')
    setGoalFilter('')
    setCourseFilter('')
    setOnlyReviews(false)
    setVisibleCount(PAGE_SIZE)
  }

  const periodLabel =
    PERIOD_FILTER_OPTIONS.find((opt) => opt.value === period)?.label ??
    'Últimos 3 meses'

  const lastSession = sessions[0] ?? null
  const lastSessionLabel = useMemo(() => {
    if (!lastSession) return 'Nenhuma sessão registrada ainda'
    const timeStr = formatTimeInTimezone(
      lastSession.ended_at ?? lastSession.created_at,
      profile?.timezone,
    )
    if (lastSession.session_date === todayIso) {
      return `Última sessão hoje às ${timeStr}`
    }
    return `Última sessão em ${formatBreadcrumbDatePt(lastSession.session_date)} às ${timeStr}`
  }, [lastSession, todayIso, profile?.timezone])

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-8 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      {/* Cabeçalho */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-[36px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            Sessões de estudo
          </h1>
          <p className="mt-1.5 text-[15px] leading-[22px] text-ink-muted sm:text-[17px]">
            Inicie o cronômetro ou abra qualquer sessão para ver anotações, páginas e
            questões.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/sessoes/nova')}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80"
        >
          <Play className="size-4 fill-current" />
          {activeSession
            ? activeSession.status === 'paused'
              ? 'Retomar sessão pausada'
              : 'Voltar para sessão ativa'
            : 'Iniciar nova sessão'}
        </button>
      </header>

      {/* Banner de sessão ativa */}
      {activeSession && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[20px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-foreground">
              <Timer className="size-5 stroke-[2]" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">
                {activeSession.status === 'paused'
                  ? 'Você tem uma sessão pausada'
                  : 'Você tem uma sessão em andamento'}
              </p>
              <p className="text-xs text-ink-muted">
                {activeSession.content_topic ||
                  (activeSession.activity_id
                    ? lookup.activitiesById.get(activeSession.activity_id)?.title
                    : null) ||
                  'Sessão livre'}{' '}
                · iniciada às{' '}
                {formatTimeInTimezone(activeSession.started_at, profile?.timezone)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/sessoes/nova')}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-bold text-foreground transition-colors hover:bg-butter-600/80"
          >
            Continuar agora
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      )}

      {/* Card de resumo amarelo */}
      <section
        aria-label="Resumo das sessões"
        className="rounded-[24px] bg-butter-100 px-6 py-6 sm:px-7"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:gap-0">
          <div className="lg:pr-6">
            <p className="text-xs font-medium text-ink-muted">Esta semana</p>
            <p className="mt-1 font-heading text-[32px] leading-9 font-extrabold tracking-[-0.03em] text-foreground">
              {formatDurationZeroPaddedHours(weekStats.totalMinutes)}
              {studyGoals?.weekly_hours_goal ? (
                <span className="ml-1.5 font-sans text-sm font-medium text-ink-muted">
                  de {studyGoals.weekly_hours_goal}h
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {weekStats.count}{' '}
              {weekStats.count === 1 ? 'sessão registrada' : 'sessões registradas'}
            </p>
          </div>

          <div className="lg:border-l lg:border-line lg:px-6">
            <p className="text-xs font-medium text-ink-muted">{periodLabel}</p>
            <p className="mt-1 font-heading text-[32px] leading-9 font-extrabold tracking-[-0.03em] text-foreground">
              {formatDurationZeroPaddedHours(periodStats.totalMinutes)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {periodStats.count}{' '}
              {periodStats.count === 1 ? 'sessão no total' : 'sessões no total'}
            </p>
          </div>

          <div className="lg:border-l lg:border-line lg:px-6">
            <p className="text-xs font-medium text-ink-muted">Média por sessão</p>
            <p className="mt-1 font-heading text-[32px] leading-9 font-extrabold tracking-[-0.03em] text-foreground">
              {formatDurationZeroPaddedHours(periodStats.avgMinutes)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {periodStats.reviewPercent}% marcadas como revisão
            </p>
          </div>

          <div className="flex flex-col justify-between gap-2 lg:pl-6 lg:text-right">
            <p className="text-xs font-medium text-ink-muted">{lastSessionLabel}</p>
          </div>
        </div>
      </section>

      {/* Barra de busca e filtros */}
      <section aria-label="Filtros do histórico" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder="Buscar por conteúdo ou observação"
              className="h-10 w-full rounded-full border border-border bg-white pr-4 pl-10 text-xs font-medium text-foreground outline-none transition-colors placeholder:text-ink-subtle hover:border-border-strong focus:border-foreground"
            />
          </div>

          <div className="relative w-full sm:w-[170px] sm:shrink-0">
            <select
              aria-label="Filtrar por período"
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value as StudySessionPeriodFilter)
                setVisibleCount(PAGE_SIZE)
              }}
              className={selectClass}
            >
              {PERIOD_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted" />
          </div>

          <div className="relative w-full sm:w-[170px] sm:shrink-0">
            <select
              aria-label="Filtrar por objetivo"
              value={goalFilter}
              onChange={(e) => {
                setGoalFilter(e.target.value)
                setCourseFilter('')
                setVisibleCount(PAGE_SIZE)
              }}
              className={selectClass}
            >
              <option value="">Todos os objetivos</option>
              {filterGoals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted" />
          </div>

          <div className="relative w-full sm:w-[170px] sm:shrink-0">
            <select
              aria-label="Filtrar por curso"
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              className={selectClass}
            >
              <option value="">Todos os cursos</option>
              {filterCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted" />
          </div>

          <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:bg-sand-100/70">
            <input
              type="checkbox"
              checked={onlyReviews}
              onChange={(e) => {
                setOnlyReviews(e.target.checked)
                setVisibleCount(PAGE_SIZE)
              }}
              className="size-3.5 rounded border-border accent-foreground"
            />
            Só revisões
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold whitespace-nowrap text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground"
            >
              <X className="size-3.5" />
              Limpar
            </button>
          )}
        </div>
      </section>

      {/* Conteúdo principal: Loading / Erro / Lista */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-[18px] bg-sand-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[20px] border border-line bg-white p-8 text-center">
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-foreground"
          >
            <RefreshCw className="size-3.5" />
            Tentar novamente
          </button>
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-[24px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 px-6 py-14 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-foreground">
            <Timer className="size-6 stroke-[2]" />
          </span>
          <h2 className="mt-4 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">
            Nenhuma sessão registrada ainda
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
            Inicie o cronômetro para registrar seu tempo efetivo de estudo, páginas lidas,
            vídeos assistidos e desempenho em questões.
          </p>
          <button
            type="button"
            onClick={() => navigate('/sessoes/nova')}
            className="mt-6 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80"
          >
            <Play className="size-4 fill-current" />
            Iniciar primeira sessão
          </button>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            Nenhuma sessão encontrada com esses filtros
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Tente ampliar o período selecionado ou limpar os filtros ativos.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-5 text-xs font-bold text-foreground hover:bg-sand-100/60"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div>
          <div className="space-y-8">
            {groupedDays.map((group) => (
            <section key={group.date} className="space-y-1">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-heading text-base font-extrabold tracking-[-0.02em] text-foreground">
                    {formatGroupDatePt(group.date)}
                  </h2>
                  {group.date === todayIso && (
                    <span className="inline-flex h-5 items-center rounded-full bg-butter-200 px-2.5 text-[11px] font-bold text-foreground">
                      Hoje
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-ink-muted">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'sessão' : 'sessões'} ·{' '}
                  {formatDurationCompact(group.totalMinutes)}
                </p>
              </div>

              <div className="divide-y divide-line">
                {group.items.map((session) => {
                  const goal = session.goal_id
                    ? lookup.goalsById.get(session.goal_id)
                    : undefined
                  const course = session.course_id
                    ? lookup.coursesById.get(session.course_id)
                    : undefined
                  const activity = session.activity_id
                    ? lookup.activitiesById.get(session.activity_id)
                    : undefined
                  const book = session.book_id
                    ? lookup.booksById.get(session.book_id)
                    : undefined

                  const title =
                    session.content_topic || activity?.title || 'Sessão livre'

                  const contextParts = [goal?.title, course?.title, book?.title].filter(Boolean)

                  const metricsParts: string[] = []
                  if (session.pages_read && session.pages_read > 0) {
                    metricsParts.push(
                      `${session.pages_read} ${
                        session.pages_read === 1 ? 'página' : 'páginas'
                      }`,
                    )
                  }
                  if (session.video_minutes && session.video_minutes > 0) {
                    metricsParts.push(
                      `${formatDurationCompact(session.video_minutes)} de vídeo`,
                    )
                  }
                  const hasQuestions =
                    session.questions_total != null &&
                    session.questions_total > 0 &&
                    session.questions_correct != null
                  const accuracy = computeAccuracyPercent(
                    session.questions_total,
                    session.questions_correct,
                  )

                  const activityColorGroup = activity
                    ? ACTIVITY_COLOR_GROUP_MAP[
                        ACTIVITY_COLOR_GROUP_BY_TYPE[activity.activity_type]
                      ]
                    : null

                  const startStr = formatTimeInTimezone(
                    session.started_at,
                    profile?.timezone,
                  )
                  const endStr = formatTimeInTimezone(
                    session.ended_at,
                    profile?.timezone,
                  )

                  return (
                    <Link
                      key={session.id}
                      to={`/sessoes/${session.id}`}
                      className="group flex flex-col gap-3 py-4 transition-colors hover:bg-cream/60 sm:flex-row sm:items-center sm:gap-6 sm:px-2"
                    >
                      {/* Duração e horário */}
                      <div className="w-[108px] shrink-0">
                        <p className="font-heading text-lg leading-6 font-extrabold tracking-[-0.02em] text-foreground">
                          {formatDurationCompact(session.duration_minutes ?? 0)}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {startStr} – {endStr}
                        </p>
                      </div>

                      {/* Título, contexto e métricas */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] leading-5 font-bold text-foreground group-hover:text-ink">
                          {title}
                        </p>

                        {contextParts.length > 0 && (
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {contextParts.join(' · ')}
                          </p>
                        )}

                        {(metricsParts.length > 0 || hasQuestions) && (
                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
                            {metricsParts.length > 0 && (
                              <span>{metricsParts.join(' · ')}</span>
                            )}
                            {metricsParts.length > 0 && hasQuestions && (
                              <span aria-hidden>·</span>
                            )}
                            {hasQuestions && (
                              <strong className="font-semibold text-foreground">
                                {session.questions_correct} de{' '}
                                {session.questions_total} questões
                                {accuracy !== null ? ` (${accuracy}%)` : ''}
                              </strong>
                            )}
                          </p>
                        )}
                      </div>

                      {/* Badges e seta */}
                      <div className="flex shrink-0 items-center gap-2">
                        {session.is_review && (
                          <span className="inline-flex h-[26px] items-center rounded-full bg-success-bg px-3 text-xs font-semibold text-success-text">
                            Revisão
                          </span>
                        )}
                        {activityColorGroup &&
                          !(session.is_review && activityColorGroup.id === 'review') && (
                            <span
                              className={`inline-flex h-[26px] items-center rounded-full px-3 text-xs font-semibold text-foreground ${activityColorGroup.chipBgClass}`}
                            >
                              {activityColorGroup.label}
                            </span>
                          )}
                        <ArrowRight className="ml-1 size-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
          </div>

          {/* Paginação */}
          <footer className="flex flex-col items-center justify-between gap-3 border-t border-line pt-5 sm:flex-row">
            <p className="text-xs text-ink-muted">
              Mostrando {visibleSessions.length} de {filteredSessions.length}{' '}
              {filteredSessions.length === 1 ? 'sessão' : 'sessões'}
            </p>
            {visibleSessions.length < filteredSessions.length && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white px-5 text-xs font-bold text-foreground transition-colors hover:border-border-strong hover:bg-sand-100/60"
              >
                Carregar mais sessões
              </button>
            )}
          </footer>
        </div>
      )}
    </div>
  )
}
