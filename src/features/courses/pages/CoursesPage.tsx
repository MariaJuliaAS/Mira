import { useMemo, useState } from 'react'
import { ChevronDown, Plus, RefreshCw, Search, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useGoals } from '@/features/goals/hooks/useGoals'
import { updateCourseStatus, uploadCourseCover } from '../api'
import { AddCourseCard } from '../components/AddCourseCard'
import { CourseCard } from '../components/CourseCard'
import { useCourses } from '../hooks/useCourses'
import { validateCoverFile } from '../schemas'
import type { Course, CourseFilterTab, CourseStatus } from '../types'

const TABS: { id: CourseFilterTab; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'not_started', label: 'Não iniciado' },
  { id: 'in_progress', label: 'Em andamento' },
  { id: 'completed', label: 'Concluído' },
]

export function CoursesPage() {
  const { user } = useAuth()
  const { courses, setCourses, isLoading, error, refetch } = useCourses()
  const { goals } = useGoals()

  const [activeTab, setActiveTab] = useState<CourseFilterTab>('all')
  const [selectedGoalId, setSelectedGoalId] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const goalTitleMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const g of goals) {
      map.set(g.id, g.title)
    }
    return map
  }, [goals])

  const counts = useMemo(() => {
    return {
      all: courses.length,
      not_started: courses.filter((c) => c.status === 'not_started').length,
      in_progress: courses.filter((c) => c.status === 'in_progress').length,
      completed: courses.filter((c) => c.status === 'completed').length,
    }
  }, [courses])

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    return courses.filter((course) => {
      if (activeTab !== 'all' && course.status !== activeTab) return false
      if (selectedGoalId !== 'all' && course.goal_id !== selectedGoalId) return false
      if (!query) return true
      return (
        course.title.toLowerCase().includes(query) ||
        (course.platform ?? '').toLowerCase().includes(query)
      )
    })
  }, [courses, activeTab, selectedGoalId, search])

  const replaceCourse = (updated: Course) => {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  const handleChangeStatus = async (course: Course, nextStatus: CourseStatus) => {
    setBusyCourseId(course.id)
    setActionError(null)
    try {
      const updated = await updateCourseStatus(course.id, nextStatus)
      replaceCourse(updated)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status do curso.',
      )
    } finally {
      setBusyCourseId(null)
    }
  }

  const handleUploadCover = async (course: Course, file: File) => {
    const validationError = validateCoverFile(file)
    if (validationError) {
      setActionError(validationError)
      return
    }
    if (!user) return

    setBusyCourseId(course.id)
    setActionError(null)
    try {
      const updated = await uploadCourseCover(user.id, course.id, file)
      replaceCourse(updated)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a capa do curso.',
      )
    } finally {
      setBusyCourseId(null)
    }
  }

  const totalLabel = counts.all === 1 ? '1 CURSO' : `${counts.all} CURSOS`
  const inProgressLabel = `${counts.in_progress} EM ANDAMENTO`

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-7 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] leading-4 font-medium tracking-[0.08em] text-ink-muted uppercase">
            {totalLabel} · {inProgressLabel}
          </p>
          <h1 className="font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            Meus cursos
          </h1>
        </div>

        <Link
          to="/cursos/novo"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-6 text-[15px] leading-5 font-bold text-foreground transition-colors hover:bg-butter-600/80 sm:self-auto"
        >
          <Plus className="size-4 stroke-[2.2]" />
          Adicionar curso
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
        <div className="relative min-w-[200px] flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 stroke-[1.9] text-ink-subtle"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar curso ou plataforma"
            aria-label="Buscar curso ou plataforma"
            className="h-10 w-full rounded-full border border-border bg-white pr-4 pl-10 text-sm text-foreground outline-none placeholder:text-ink-subtle focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filtrar cursos por status"
          className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-nowrap"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id
            const count = counts[tab.id]
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] leading-[18px] whitespace-nowrap transition-colors xl:px-3.5 xl:text-sm',
                  isSelected
                    ? 'bg-primary font-semibold text-foreground'
                    : 'border border-border bg-white font-medium text-foreground hover:bg-sand-100/70',
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    isSelected ? 'text-foreground/80' : 'text-ink-muted',
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative shrink-0">
          <Target
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 stroke-[1.9] text-ink-muted"
          />
          <select
            aria-label="Filtrar por objetivo"
            value={selectedGoalId}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="h-10 max-w-[196px] cursor-pointer appearance-none truncate rounded-full border border-border bg-white pr-8 pl-9 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-sand-100/60 focus:border-foreground xl:text-sm"
          >
            <option value="all">Todos os objetivos</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
          />
        </div>
      </div>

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

      {isLoading ? (
        <section
          aria-label="Carregando cursos"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-[320px] animate-pulse rounded-[22px] border border-border bg-sand-100/50"
            />
          ))}
        </section>
      ) : (
        <>
          <section
            aria-label="Lista de cursos"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                goalTitle={
                  course.goal_id ? (goalTitleMap.get(course.goal_id) ?? null) : null
                }
                isBusy={busyCourseId === course.id}
                onChangeStatus={(target, next) => void handleChangeStatus(target, next)}
                onUploadCover={(target, file) => void handleUploadCover(target, file)}
              />
            ))}

            {activeTab === 'all' && selectedGoalId === 'all' && !search.trim() && (
              <AddCourseCard />
            )}
          </section>

          {filteredCourses.length === 0 &&
            (search.trim() || activeTab !== 'all' || selectedGoalId !== 'all') && (
              <div className="flex flex-col items-center justify-center rounded-[24px] border border-border bg-white px-6 py-14 text-center">
                <p className="font-heading text-lg font-extrabold text-foreground">
                  Nenhum curso encontrado
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Tente ajustar a busca ou trocar os filtros acima.
                </p>
              </div>
            )}
        </>
      )}
    </div>
  )
}
