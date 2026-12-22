import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Search } from 'lucide-react'
import { cn } from 'cn'
import { useCourses } from '@/features/courses/hooks/useCourses'
import { countActivitiesByGoal } from '@/features/planning/api'
import { reactivateGoal, updateGoalStatus } from '../api'
import { AddGoalCard } from '../components/AddGoalCard'
import { ArchiveGoalModal } from '../components/ArchiveGoalModal'
import { CreateGoalModal } from '../components/CreateGoalModal'
import { EditGoalModal } from '../components/EditGoalModal'
import { GoalCard } from '../components/GoalCard'
import { useGoals } from '../hooks/useGoals'
import type { Goal, GoalStatus, GoalTab } from '../types'
import { getGoalTab } from '../utils'

const TABS: { id: GoalTab; label: string }[] = [
  { id: 'ativos', label: 'Ativos' },
  { id: 'concluidos', label: 'Concluídos' },
  { id: 'arquivados', label: 'Arquivados' },
]

export function GoalsPage() {
  const { goals, setGoals, isLoading, error, refetch } = useGoals()
  const { courses } = useCourses()
  const [activeTab, setActiveTab] = useState<GoalTab>('ativos')
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [archivingGoal, setArchivingGoal] = useState<Goal | null>(null)
  const [busyGoalId, setBusyGoalId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [activitiesCountByGoal, setActivitiesCountByGoal] = useState<Map<string, number>>(
    () => new Map(),
  )

  useEffect(() => {
    let active = true
    countActivitiesByGoal()
      .then((countsMap) => {
        if (!active) return
        setActivitiesCountByGoal(countsMap)
      })
      .catch(() => {
        // mantém contagem zerada em caso de falha silenciosa
      })
    return () => {
      active = false
    }
  }, [])

  const coursesCountByGoal = useMemo(() => {
    const countsMap = new Map<string, number>()
    for (const course of courses) {
      if (!course.goal_id) continue
      countsMap.set(course.goal_id, (countsMap.get(course.goal_id) ?? 0) + 1)
    }
    return countsMap
  }, [courses])

  const counts = useMemo(() => {
    const ativos = goals.filter((g) => getGoalTab(g.status) === 'ativos').length
    const concluidos = goals.filter((g) => getGoalTab(g.status) === 'concluidos').length
    const arquivados = goals.filter((g) => getGoalTab(g.status) === 'arquivados').length
    return {
      total: goals.length,
      ativos,
      concluidos,
      arquivados,
    }
  }, [goals])

  const filteredGoals = useMemo(() => {
    const query = search.trim().toLowerCase()
    return goals.filter((goal) => {
      if (getGoalTab(goal.status) !== activeTab) return false
      if (!query) return true
      return (
        goal.title.toLowerCase().includes(query) ||
        (goal.description ?? '').toLowerCase().includes(query) ||
        (goal.category ?? '').toLowerCase().includes(query)
      )
    })
  }, [goals, activeTab, search])

  const replaceGoal = (updated: Goal) => {
    setGoals((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
  }

  const handleCreated = (created: Goal) => {
    setGoals((prev) => [created, ...prev])
    setActiveTab('ativos')
  }

  const handleChangeStatus = async (goal: Goal, nextStatus: GoalStatus) => {
    setBusyGoalId(goal.id)
    setActionError(null)
    try {
      const updated = await updateGoalStatus(goal.id, nextStatus)
      replaceGoal(updated)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status do objetivo.',
      )
    } finally {
      setBusyGoalId(null)
    }
  }

  const handleToggleArchive = async (goal: Goal) => {
    if (goal.status === 'archived') {
      setBusyGoalId(goal.id)
      setActionError(null)
      try {
        const updated = await reactivateGoal(goal.id)
        replaceGoal(updated)
      } catch (err) {
        setActionError(
          err instanceof Error
            ? err.message
            : 'Não foi possível desarquivar o objetivo.',
        )
      } finally {
        setBusyGoalId(null)
      }
      return
    }

    setArchivingGoal(goal)
  }

  const totalLabel = counts.total === 1 ? '1 OBJETIVO' : `${counts.total} OBJETIVOS`
  const ativosLabel = counts.ativos === 1 ? '1 ATIVO' : `${counts.ativos} ATIVOS`

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-7 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] leading-4 font-medium tracking-[0.08em] text-ink-muted uppercase">
            {totalLabel} · {ativosLabel}
          </p>
          <h1 className="font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            Meus objetivos
          </h1>
          <p className="mt-1 text-[16px] leading-[22px] text-ink-muted">
            Tudo o que você quer conquistar, com o caminho até lá organizado em um só lugar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-primary px-6 text-[15px] leading-5 font-bold text-foreground transition-colors hover:bg-butter-600/80 sm:self-auto"
        >
          <Plus className="size-4 stroke-[2.2]" />
          Adicionar objetivo
        </button>
      </header>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filtrar objetivos por estado"
          className="flex flex-wrap items-center gap-2.5"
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
                  'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm leading-[18px] transition-colors',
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

        <div className="relative w-full sm:w-[272px]">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 stroke-[1.9] text-ink-subtle"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar objetivo"
            aria-label="Buscar objetivo"
            className="h-10 w-full rounded-full border border-border bg-white pr-4 pl-10 text-sm text-foreground outline-none placeholder:text-ink-subtle focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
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
          aria-label="Carregando objetivos"
          className="grid grid-cols-1 gap-6 xl:grid-cols-2"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[236px] animate-pulse rounded-[24px] border border-border bg-sand-100/50 p-7"
            />
          ))}
        </section>
      ) : (
        <>
          <section
            aria-label="Lista de objetivos"
            className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2"
          >
            {filteredGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                coursesCount={coursesCountByGoal.get(goal.id) ?? 0}
                activitiesCount={activitiesCountByGoal.get(goal.id) ?? 0}
                isBusy={busyGoalId === goal.id}
                onEdit={(target) => setEditingGoal(target)}
                onToggleArchive={(target) => void handleToggleArchive(target)}
                onChangeStatus={(target, next) => void handleChangeStatus(target, next)}
              />
            ))}

            {activeTab === 'ativos' && !search.trim() && (
              <AddGoalCard onClick={() => setIsCreateOpen(true)} />
            )}
          </section>

          {filteredGoals.length === 0 && (search.trim() || activeTab !== 'ativos') && (
            <div className="flex flex-col items-center justify-center rounded-[24px] border border-border bg-white px-6 py-14 text-center">
              <p className="font-heading text-lg font-extrabold text-foreground">
                Nenhum objetivo por aqui
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {search.trim()
                  ? 'Tente ajustar a busca ou trocar o filtro acima.'
                  : activeTab === 'concluidos'
                    ? 'Quando você concluir um objetivo, ele vai aparecer aqui.'
                    : 'Objetivos arquivados ficam guardados aqui e podem ser reativados a qualquer momento.'}
              </p>
            </div>
          )}
        </>
      )}

      <CreateGoalModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      <EditGoalModal
        open={Boolean(editingGoal)}
        goal={editingGoal}
        onClose={() => setEditingGoal(null)}
        onUpdated={replaceGoal}
        onRequestArchive={() => {
          const target = editingGoal
          setEditingGoal(null)
          if (target) setArchivingGoal(target)
        }}
      />

      <ArchiveGoalModal
        open={Boolean(archivingGoal)}
        goal={archivingGoal}
        onClose={() => setArchivingGoal(null)}
        onArchived={replaceGoal}
      />
    </div>
  )
}
