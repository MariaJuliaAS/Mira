import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Bookmark,
  Calendar,
  Check,
  ListChecks,
  Pause,
  Pencil,
  Play,
  RotateCcw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import type { Goal, GoalStatus } from '../types'
import { formatGoalDeadline, GOAL_STATUS_CONFIG } from '../utils'
import { CategoryIcon } from './CategoryIcon'

interface GoalCardProps {
  goal: Goal
  coursesCount?: number
  activitiesCount?: number
  isBusy?: boolean
  onEdit: (goal: Goal) => void
  onToggleArchive: (goal: Goal) => void
  onChangeStatus: (goal: Goal, nextStatus: GoalStatus) => void
}

const iconBtnClass =
  'flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-sand-100 hover:text-foreground disabled:pointer-events-none disabled:opacity-40'

export function GoalCard({
  goal,
  coursesCount = 0,
  activitiesCount = 0,
  isBusy = false,
  onEdit,
  onToggleArchive,
  onChangeStatus,
}: GoalCardProps) {
  const statusStyle = GOAL_STATUS_CONFIG[goal.status]
  const deadline = formatGoalDeadline(goal.target_date)
  const isArchived = goal.status === 'archived'
  const hasDescription = Boolean(goal.description?.trim())

  return (
    <article
      className={cn(
        'group flex flex-col rounded-[24px] border border-border bg-white p-7 transition-colors hover:border-border-strong',
        hasDescription ? 'gap-5' : 'gap-4',
      )}
    >
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3">
          {/* Meta editorial sem pílulas preenchidas */}
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs leading-4">
            {goal.category && (
              <>
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-ink-muted">
                  <CategoryIcon
                    category={goal.category}
                    className="size-3.5 shrink-0 stroke-[1.9] text-butter-text"
                  />
                  <span className="truncate">{goal.category}</span>
                </span>
                <span aria-hidden className="text-border-strong">
                  ·
                </span>
              </>
            )}

            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 font-medium',
                statusStyle.text,
              )}
            >
              {goal.status === 'completed' ? (
                <Check className="size-3 stroke-[2.6]" />
              ) : (
                <span className={cn('size-1.5 rounded-full', statusStyle.dot)} />
              )}
              {statusStyle.label}
            </span>
          </div>

          {/* Ações discretas no próprio card */}
          <div className="flex shrink-0 items-center gap-0.5">
            {goal.status === 'active' && (
              <>
                <button
                  type="button"
                  title="Concluir objetivo"
                  aria-label={`Concluir ${goal.title}`}
                  disabled={isBusy}
                  onClick={() => onChangeStatus(goal, 'completed')}
                  className={cn(iconBtnClass, 'hover:bg-success-bg/70 hover:text-success-text')}
                >
                  <Check className="size-4 stroke-[2]" />
                </button>
                <button
                  type="button"
                  title="Pausar objetivo"
                  aria-label={`Pausar ${goal.title}`}
                  disabled={isBusy}
                  onClick={() => onChangeStatus(goal, 'paused')}
                  className={iconBtnClass}
                >
                  <Pause className="size-3.5 stroke-[2]" />
                </button>
              </>
            )}

            {goal.status === 'paused' && (
              <>
                <button
                  type="button"
                  title="Retomar objetivo"
                  aria-label={`Retomar ${goal.title}`}
                  disabled={isBusy}
                  onClick={() => onChangeStatus(goal, 'active')}
                  className={cn(iconBtnClass, 'hover:bg-success-bg/70 hover:text-success-text')}
                >
                  <Play className="size-3.5 stroke-[2]" />
                </button>
                <button
                  type="button"
                  title="Concluir objetivo"
                  aria-label={`Concluir ${goal.title}`}
                  disabled={isBusy}
                  onClick={() => onChangeStatus(goal, 'completed')}
                  className={cn(iconBtnClass, 'hover:bg-success-bg/70 hover:text-success-text')}
                >
                  <Check className="size-4 stroke-[2]" />
                </button>
              </>
            )}

            {goal.status === 'completed' && (
              <button
                type="button"
                title="Reabrir objetivo"
                aria-label={`Reabrir ${goal.title}`}
                disabled={isBusy}
                onClick={() => onChangeStatus(goal, 'active')}
                className={iconBtnClass}
              >
                <RotateCcw className="size-3.5 stroke-[2]" />
              </button>
            )}

            <button
              type="button"
              title="Editar objetivo"
              aria-label={`Editar ${goal.title}`}
              disabled={isBusy}
              onClick={() => onEdit(goal)}
              className={iconBtnClass}
            >
              <Pencil className="size-3.5 stroke-[2]" />
            </button>

            <button
              type="button"
              title={isArchived ? 'Desarquivar objetivo' : 'Arquivar objetivo'}
              aria-label={
                isArchived ? `Desarquivar ${goal.title}` : `Arquivar ${goal.title}`
              }
              disabled={isBusy}
              onClick={() => onToggleArchive(goal)}
              className={iconBtnClass}
            >
              {isArchived ? (
                <ArchiveRestore className="size-4 stroke-[1.9]" />
              ) : (
                <Archive className="size-4 stroke-[1.9]" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Link
            to={`/objetivos/${goal.id}`}
            className="font-heading text-[22px] leading-[26px] font-extrabold tracking-[-0.03em] text-foreground transition-opacity hover:opacity-80"
          >
            {goal.title}
          </Link>
          {hasDescription && (
            <p className="line-clamp-3 text-sm leading-[21px] text-ink-muted">
              {goal.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line-soft pt-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] leading-4">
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

          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Bookmark className="size-3.5 shrink-0 stroke-[1.9] text-ink-muted" />
            {coursesCount === 1 ? '1 curso' : `${coursesCount} cursos`}
          </span>

          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <ListChecks className="size-3.5 shrink-0 stroke-[1.9] text-ink-muted" />
            {activitiesCount === 1 ? '1 atividade' : `${activitiesCount} atividades`}
          </span>
        </div>

        <Link
          to={`/objetivos/${goal.id}`}
          aria-label={`Abrir objetivo ${goal.title}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-foreground transition-colors hover:bg-butter-600/80"
        >
          <ArrowRight className="size-4 stroke-[2.2]" />
        </Link>
      </div>
    </article>
  )
}
