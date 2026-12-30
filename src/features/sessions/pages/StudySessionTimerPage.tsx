import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bookmark,
  ChevronDown,
  Clock,
  ListChecks,
  Pause,
  Play,
  Square,
  Target,
  TrendingUp,
  X,
} from 'lucide-react'
import { MiraLogo } from '@/components/MiraLogo'
import { useAuth } from '@/features/auth/context/AuthContext'
import type { Activity } from '@/features/planning/types'
import { formatShortDatePt, getTodayInTimezone } from '@/features/planning/utils'
import {
  getActiveStudySession,
  listCompletedSessionsByDateRange,
  listOpenActivitiesForSession,
  listSessionReferenceEntities,
  pauseStudySession,
  resumeStudySession,
  startStudySession,
} from '../api'
import { SessionAudioControls } from '../components/SessionAudioControls'
import { SessionFinalizeView } from '../components/SessionFinalizeView'
import { useSessionAmbientAudio } from '../hooks/useSessionAmbientAudio'
import type { SessionEntityLookup, StudySession } from '../types'
import {
  computeCurrentPauseSeconds,
  computeElapsedSeconds,
  computeTotalPauseMinutes,
  formatDurationZeroPaddedHours,
  formatMinutesSeconds,
  formatTimeInTimezone,
  getWeekBoundsForDate,
  splitClockSeconds,
} from '../utils'

const EMPTY_LOOKUP: SessionEntityLookup = {
  goalsById: new Map(),
  coursesById: new Map(),
  activitiesById: new Map(),
  booksById: new Map(),
  goalsList: [],
  coursesList: [],
  activitiesList: [],
  booksList: [],
}

const selectFieldClass =
  'h-12 w-full appearance-none rounded-full border border-border bg-white pr-10 pl-4 text-sm font-medium text-foreground outline-none transition-colors hover:border-border-strong focus:border-foreground'

interface FinalizeSnapshot {
  trackedSeconds: number
  endedAtIso: string
}

function getFinalizeSnapshotKey(sessionId: string): string {
  return `mira:session-finalize-snapshot:${sessionId}`
}

function getFinalizeDraftKey(sessionId: string): string {
  return `mira:session-finalize-draft:${sessionId}`
}

function readFinalizeSnapshot(sessionId: string): FinalizeSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(getFinalizeSnapshotKey(sessionId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<FinalizeSnapshot>
    if (
      typeof parsed.trackedSeconds === 'number' &&
      typeof parsed.endedAtIso === 'string'
    ) {
      return {
        trackedSeconds: parsed.trackedSeconds,
        endedAtIso: parsed.endedAtIso,
      }
    }
    return null
  } catch {
    return null
  }
}

function saveFinalizeSnapshot(
  sessionId: string,
  snapshot: FinalizeSnapshot,
): void {
  try {
    window.sessionStorage.setItem(
      getFinalizeSnapshotKey(sessionId),
      JSON.stringify(snapshot),
    )
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function clearFinalizeStorage(sessionId: string): void {
  try {
    window.sessionStorage.removeItem(getFinalizeSnapshotKey(sessionId))
    window.sessionStorage.removeItem(getFinalizeDraftKey(sessionId))
  } catch {
    // Ignore storage errors
  }
}

export function StudySessionTimerPage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const todayIso = useMemo(
    () => getTodayInTimezone(profile?.timezone),
    [profile?.timezone],
  )

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const [activeSession, setActiveSession] = useState<StudySession | null>(null)
  const [openActivities, setOpenActivities] = useState<Activity[]>([])
  const [lookup, setLookup] = useState<SessionEntityLookup>(EMPTY_LOOKUP)
  const [weekAccumulatedMinutes, setWeekAccumulatedMinutes] = useState(0)

  // Campos de preparação (Pronta para iniciar)
  const [selectedActivityId, setSelectedActivityId] = useState('')
  const [selectedGoalId, setSelectedGoalId] = useState('')
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [selectedBookId, setSelectedBookId] = useState('')
  const [contentTopic, setContentTopic] = useState('')

  // Finalização
  const [finalizingSnapshot, setFinalizingSnapshot] = useState<{
    trackedSeconds: number
    endedAtIso: string
  } | null>(null)

  // Tick do relógio em tempo real
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [reloadKey, setReloadKey] = useState(0)

  const ambientAudio = useSessionAmbientAudio()

  const reloadInitialState = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true
    const { weekStart, weekEnd } = getWeekBoundsForDate(todayIso)

    Promise.all([
      getActiveStudySession(),
      listOpenActivitiesForSession(),
      listSessionReferenceEntities(),
      listCompletedSessionsByDateRange(weekStart, weekEnd),
    ])
      .then(([activeSess, activities, refs, weekSessions]) => {
        if (!active) return
        setActiveSession(activeSess)
        if (activeSess) {
          const restored = readFinalizeSnapshot(activeSess.id)
          if (restored) {
            setFinalizingSnapshot(restored)
          }
        }
        setOpenActivities(activities)
        setLookup(refs)
        const totalMin = weekSessions.reduce(
          (sum, s) => sum + (s.duration_minutes ?? 0),
          0,
        )
        setWeekAccumulatedMinutes(totalMin)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Não foi possível preparar a sessão de estudo.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [todayIso, reloadKey])

  useEffect(() => {
    if (!activeSession || finalizingSnapshot) return
    const interval = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(interval)
  }, [activeSession, finalizingSnapshot])

  // Seletores filtrados conforme R9
  const activeGoals = useMemo(
    () =>
      lookup.goalsList.filter(
        (g) => g.deleted_at === null && g.status === 'active',
      ),
    [lookup.goalsList],
  )

  const availableCourses = useMemo(() => {
    const nonDeleted = lookup.coursesList.filter((c) => c.deleted_at === null)
    if (!selectedGoalId) return nonDeleted
    return nonDeleted.filter((c) => c.goal_id === selectedGoalId)
  }, [lookup.coursesList, selectedGoalId])

  const availableBooks = useMemo(() => {
    const statusOrder: Record<string, number> = {
      reading: 0,
      want_to_read: 1,
      finished: 2,
    }
    return lookup.booksList
      .filter((b) => b.deleted_at === null)
      .sort((a, b) => (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3))
  }, [lookup.booksList])

  const handleSelectActivity = (activityId: string) => {
    setSelectedActivityId(activityId)
    if (!activityId) return
    const found = openActivities.find((a) => a.id === activityId)
    if (!found) return
    if (found.goal_id) {
      setSelectedGoalId(found.goal_id)
    }
    if (found.course_id) {
      setSelectedCourseId(found.course_id)
    }
  }

  const handleSelectGoal = (goalId: string) => {
    setSelectedGoalId(goalId)
    if (selectedCourseId) {
      const course = lookup.coursesById.get(selectedCourseId)
      if (course && goalId && course.goal_id !== goalId) {
        setSelectedCourseId('')
      }
    }
  }

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId)
    if (!courseId) return
    const course = lookup.coursesById.get(courseId)
    if (course?.goal_id && !selectedGoalId) {
      setSelectedGoalId(course.goal_id)
    }
  }

  const handleStartSession = async () => {
    ambientAudio.unlock()
    setIsBusy(true)
    setActionError(null)
    try {
      const created = await startStudySession({
        activity_id: selectedActivityId || null,
        goal_id: selectedGoalId || null,
        course_id: selectedCourseId || null,
        book_id: selectedBookId || null,
        content_topic: contentTopic.trim() || null,
        session_date: todayIso,
      })
      setNowMs(Date.now())
      setActiveSession(created)
      ambientAudio.onSessionStarted()
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível iniciar a sessão.',
      )
    } finally {
      setIsBusy(false)
    }
  }

  const handlePause = async () => {
    if (!activeSession) return
    setIsBusy(true)
    setActionError(null)
    try {
      const updated = await pauseStudySession(activeSession.id)
      setNowMs(Date.now())
      setActiveSession(updated)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível pausar a sessão.',
      )
    } finally {
      setIsBusy(false)
    }
  }

  const handleResume = async () => {
    if (!activeSession) return
    setIsBusy(true)
    setActionError(null)
    try {
      clearFinalizeStorage(activeSession.id)
      const updated = await resumeStudySession(activeSession.id)
      setNowMs(Date.now())
      setActiveSession(updated)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível retomar a sessão.',
      )
    } finally {
      setIsBusy(false)
    }
  }

  const handleFinish = async () => {
    if (!activeSession) return
    setIsBusy(true)
    setActionError(null)
    try {
      let current = activeSession
      if (current.status === 'in_progress') {
        current = await pauseStudySession(current.id)
        setActiveSession(current)
      }
      const snapshotNow = Date.now()
      const elapsed = computeElapsedSeconds(current, snapshotNow)
      const snapshot: FinalizeSnapshot = {
        trackedSeconds: elapsed,
        endedAtIso: new Date(snapshotNow).toISOString(),
      }
      ambientAudio.reset()
      saveFinalizeSnapshot(current.id, snapshot)
      setFinalizingSnapshot(snapshot)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Não foi possível finalizar a sessão.',
      )
    } finally {
      setIsBusy(false)
    }
  }

  // Modo Finalização
  if (activeSession && finalizingSnapshot) {
    return (
      <SessionFinalizeView
        session={activeSession}
        trackedSeconds={finalizingSnapshot.trackedSeconds}
        endedAtIso={finalizingSnapshot.endedAtIso}
        timezone={profile?.timezone}
        lookup={lookup}
        onSaved={(saved) => {
          clearFinalizeStorage(activeSession.id)
          navigate(`/sessoes/${saved.id}`, { replace: true })
        }}
        onDiscarded={() => {
          clearFinalizeStorage(activeSession.id)
          navigate('/sessoes', { replace: true })
        }}
      />
    )
  }

  // Loading inicial
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <MiraLogo />
          <button
            type="button"
            onClick={() => navigate('/sessoes')}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            <X className="size-4" />
            Fechar
          </button>
        </header>
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="h-44 w-full max-w-[680px] animate-pulse rounded-[28px] bg-sand-100" />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <MiraLogo />
          <button
            type="button"
            onClick={() => navigate('/sessoes')}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-medium text-ink-muted hover:text-foreground"
          >
            <X className="size-4" />
            Fechar
          </button>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <p className="max-w-md text-sm font-medium text-danger">{loadError}</p>
          <button
            type="button"
            onClick={reloadInitialState}
            className="mt-4 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-foreground"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  // Estado: Sessão Em andamento ou Pausada
  if (activeSession) {
    const isPaused = activeSession.status === 'paused'
    const elapsedSeconds = computeElapsedSeconds(activeSession, nowMs)
    const clock = splitClockSeconds(elapsedSeconds)
    const currentPauseSeconds = computeCurrentPauseSeconds(activeSession, nowMs)
    const totalPauseMinutes = computeTotalPauseMinutes(activeSession, nowMs)

    const linkedGoal = activeSession.goal_id
      ? lookup.goalsById.get(activeSession.goal_id)
      : undefined
    const linkedCourse = activeSession.course_id
      ? lookup.coursesById.get(activeSession.course_id)
      : undefined
    const linkedActivity = activeSession.activity_id
      ? lookup.activitiesById.get(activeSession.activity_id)
      : undefined

    const sessionTitle =
      linkedActivity?.title ||
      activeSession.content_topic ||
      linkedCourse?.title ||
      linkedGoal?.title ||
      'Sessão livre'

    const startTimeLabel = formatTimeInTimezone(
      activeSession.started_at,
      profile?.timezone,
    )

    return (
      <div className="flex min-h-screen flex-col bg-white">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <MiraLogo />
          <button
            type="button"
            onClick={() => navigate('/sessoes')}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            <X className="size-4" />
            Sair do foco
          </button>
        </header>

        <main className="mx-auto flex w-full max-w-[780px] flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <h1 className="mt-4 font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            {sessionTitle}
          </h1>

          {(linkedGoal || linkedCourse || activeSession.content_topic) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {linkedGoal && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-muted">
                  <Target className="size-3.5 text-ink-subtle" />
                  {linkedGoal.title}
                </span>
              )}
              {linkedCourse && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-muted">
                  <Bookmark className="size-3.5 text-ink-subtle" />
                  {linkedCourse.title}
                </span>
              )}
              {activeSession.content_topic &&
                activeSession.content_topic !== sessionTitle && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-muted">
                    <ListChecks className="size-3.5 text-ink-subtle" />
                    {activeSession.content_topic}
                  </span>
                )}
            </div>
          )}

          <div
            className={`mt-8 w-full rounded-[28px] px-6 py-10 transition-colors sm:py-12 ${
              isPaused ? 'bg-sand-100' : 'bg-butter-100'
            }`}
          >
            <div
              aria-live="off"
              className={`font-heading text-[60px] leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-[96px] lg:text-[112px] ${
                isPaused ? 'text-ink-subtle' : 'text-foreground'
              }`}
            >
              <span>{clock.hours}</span>
              <span className={isPaused ? 'text-ink-disabled' : 'text-butter-600'}>
                :
              </span>
              <span>{clock.minutes}</span>
              <span className={isPaused ? 'text-ink-disabled' : 'text-butter-600'}>
                :
              </span>
              <span>{clock.seconds}</span>
            </div>

            <p className="mt-4 text-xs font-medium text-ink-muted">
              {isPaused
                ? `o tempo não está sendo contado · pausada há ${formatMinutesSeconds(currentPauseSeconds)}`
                : 'tempo efetivo de estudo · pausas descontadas'}
            </p>
          </div>

          {actionError && (
            <div
              role="alert"
              className="mt-5 w-full rounded-[14px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
            >
              {actionError}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            {isPaused ? (
              <button
                type="button"
                onClick={() => void handleResume()}
                disabled={isBusy}
                className="inline-flex h-[52px] min-w-[176px] cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-8 text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
              >
                <Play className="size-4 fill-current" />
                Retomar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handlePause()}
                disabled={isBusy}
                className="inline-flex h-[52px] min-w-[176px] cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-8 text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
              >
                <Pause className="size-4 stroke-[2.2]" />
                Pausar
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleFinish()}
              disabled={isBusy}
              className="inline-flex h-[52px] min-w-[176px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-border bg-white px-8 text-[15px] font-bold text-foreground transition-colors hover:border-border-strong hover:bg-sand-100/50 disabled:opacity-50"
            >
              <Square className="size-3.5 fill-current" />
              Finalizar
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-left">
            <div className="flex items-center gap-2.5">
              <Clock className="size-4 text-ink-subtle" />
              <div>
                <p className="text-[11px] font-medium text-ink-muted">Início</p>
                <p className="text-sm font-bold text-foreground">{startTimeLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Pause className="size-4 text-ink-subtle" />
              <div>
                <p className="text-[11px] font-medium text-ink-muted">Pausas</p>
                <p className="text-sm font-bold text-foreground">
                  {activeSession.pause_count} · {totalPauseMinutes} min
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <TrendingUp className="size-4 text-ink-subtle" />
              <div>
                <p className="text-[11px] font-medium text-ink-muted">
                  Acumulado na semana
                </p>
                <p className="text-sm font-bold text-foreground">
                  {formatDurationZeroPaddedHours(weekAccumulatedMinutes)}
                </p>
              </div>
            </div>
          </div>
        </main>

        <footer className="flex items-center justify-center px-6 py-4 sm:justify-end sm:px-10">
          <SessionAudioControls audio={ambientAudio} autoplayOnSelect />
        </footer>
      </div>
    )
  }

  // Estado: Pronta para iniciar
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <MiraLogo />
        <button
          type="button"
          onClick={() => {
            ambientAudio.reset()
            navigate('/sessoes')
          }}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-foreground"
        >
          <X className="size-4" />
          Fechar
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-[820px] flex-1 flex-col items-center justify-center px-6 py-8 text-center">

        <h1 className="mt-4 font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
          O que você vai estudar agora?
        </h1>

        <p className="mt-2 text-xs text-ink-muted">
          Escolha uma atividade planejada ou inicie uma sessão livre — todos os campos
          abaixo são opcionais.
        </p>

        {/* Atividade planejada e Conteúdo */}
        <div className="mt-7 grid w-full grid-cols-1 gap-3.5 text-left sm:grid-cols-2">
          <div>
            <label
              htmlFor="session-activity-select"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Atividade planejada · opcional
            </label>
            <div className="relative">
              <select
                id="session-activity-select"
                value={selectedActivityId}
                onChange={(e) => handleSelectActivity(e.target.value)}
                className={selectFieldClass}
              >
                <option value="">Sessão livre (sem atividade vinculada)</option>
                {openActivities.map((act) => {
                  const rawContext =
                    (act.course_id
                      ? lookup.coursesById.get(act.course_id)?.title
                      : undefined) ??
                    (act.goal_id
                      ? lookup.goalsById.get(act.goal_id)?.title
                      : undefined) ??
                    null
                  const contextTag = rawContext
                    ? ` · ${rawContext.length > 28 ? `${rawContext.slice(0, 27).trimEnd()}…` : rawContext}`
                    : ''
                  const dateTag =
                    act.scheduled_date < todayIso
                      ? ` · Atrasada (${formatShortDatePt(act.scheduled_date)})`
                      : act.scheduled_date === todayIso
                        ? ' · Hoje'
                        : ` · ${formatShortDatePt(act.scheduled_date)}`
                  return (
                    <option key={act.id} value={act.id}>
                      {act.title}
                      {contextTag}
                      {dateTag}
                    </option>
                  )
                })}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="session-content-input"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Conteúdo · opcional
            </label>
            <input
              id="session-content-input"
              type="text"
              maxLength={200}
              value={contentTopic}
              onChange={(e) => setContentTopic(e.target.value)}
              placeholder="Ex.: Integrais definidas · cap. 4"
              className="h-12 w-full rounded-full border border-border bg-white px-4 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-ink-subtle hover:border-border-strong focus:border-foreground"
            />
          </div>
        </div>

        {/* Objetivo, Curso e Livro */}
        <div className="mt-4 grid w-full grid-cols-1 gap-3.5 text-left sm:grid-cols-3">
          <div>
            <label
              htmlFor="session-goal-select"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Objetivo · opcional
            </label>
            <div className="relative">
              <select
                id="session-goal-select"
                value={selectedGoalId}
                onChange={(e) => handleSelectGoal(e.target.value)}
                className={selectFieldClass}
              >
                <option value="">Nenhum objetivo</option>
                {activeGoals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="session-course-select"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Curso · opcional
            </label>
            <div className="relative">
              <select
                id="session-course-select"
                value={selectedCourseId}
                onChange={(e) => handleSelectCourse(e.target.value)}
                className={selectFieldClass}
              >
                <option value="">Nenhum curso</option>
                {availableCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="session-book-select"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Livro · opcional
            </label>
            <div className="relative">
              <select
                id="session-book-select"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className={selectFieldClass}
              >
                <option value="">Nenhum livro</option>
                {availableBooks.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title}
                    {book.status === 'reading' ? ' · Lendo' : ''}
                    {book.status === 'want_to_read' ? ' · Quero ler' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>
        </div>

        {/* Display do cronômetro zerado */}
        <div className="mt-7 w-full rounded-[28px] bg-sand-100 px-6 py-10 sm:py-12">
          <div className="font-heading text-[60px] leading-none font-extrabold tracking-[-0.04em] text-ink-disabled tabular-nums sm:text-[96px] lg:text-[112px]">
            00:00:00
          </div>
          <p className="mt-4 text-xs font-medium text-ink-muted">
            o cronômetro começa quando você tocar em iniciar
          </p>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-5 w-full rounded-[14px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
          >
            {actionError}
          </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            onClick={() => void handleStartSession()}
            disabled={isBusy}
            className="inline-flex h-[52px] min-w-[220px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-primary px-9 text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
          >
            <Play className="size-4 fill-current" />
            {isBusy ? 'Iniciando...' : 'Iniciar sessão'}
          </button>
        </div>
      </main>

      <footer className="flex items-center justify-center px-6 py-4 sm:justify-end sm:px-10">
        <SessionAudioControls
          audio={ambientAudio}
          autoplayOnSelect={false}
        />
      </footer>
    </div>
  )
}
