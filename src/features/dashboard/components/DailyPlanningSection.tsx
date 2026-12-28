import { Link } from 'react-router-dom'
import { ArrowRight, CalendarPlus } from 'lucide-react'
import { cn } from 'cn'
import type { DashboardActivityItem } from '../types'

interface DailyPlanningSectionProps {
  todayLabel: string
  items: DashboardActivityItem[]
  onAddActivity: () => void
}

export function DailyPlanningSection({
  todayLabel,
  items,
  onAddActivity,
}: DailyPlanningSectionProps) {
  return (
    <section aria-label="Planejamento do dia" className="flex flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3.5">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="font-heading text-[28px] leading-[34px] font-extrabold tracking-[-0.03em] text-foreground">
            Planejamento do dia
          </h1>
          <span className="text-sm font-normal text-ink-muted">{todayLabel}</span>
        </div>

        <Link
          to="/planejamento"
          className="text-[13px] leading-4 font-semibold text-ink-muted underline-offset-2 transition-colors hover:text-foreground hover:underline"
        >
          Ver planejamento completo
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-butter-dashed bg-butter-50 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Nenhuma atividade planejada para hoje
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Organize seu dia adicionando uma atividade de estudo ou revisão.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddActivity}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
          >
            <CalendarPlus className="size-4 text-ink-muted" />
            <span>Adicionar atividade</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line border-t border-b border-line">
          {items.map((item) => {
            const isCompleted = item.activity.status === 'completed'
            const isRescheduled = !isCompleted && item.activity.rescheduled_count > 0

            return (
              <Link
                key={item.activity.id}
                to="/planejamento"
                className="flex items-center gap-6 py-4 transition-colors hover:bg-cream/50"
              >
                <div className="flex w-[124px] shrink-0 flex-col gap-0.5">
                  <p className="font-heading text-[17px] leading-[21px] font-extrabold tracking-[-0.02em] text-foreground tabular-nums">
                    {item.timeLabel}
                  </p>
                  {item.durationLabel && (
                    <p className="text-xs leading-4 font-medium text-ink-muted tabular-nums">
                      {item.durationLabel}
                    </p>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <p
                    className={cn(
                      'truncate text-[15px] leading-5 font-semibold text-foreground',
                      isCompleted && 'line-through opacity-70',
                    )}
                  >
                    {item.activity.title}
                    {isCompleted && (
                      <span className="ml-1.5 text-[10px] font-semibold text-success-text">
                        (Concluída)
                      </span>
                    )}
                    {isRescheduled && (
                      <span className="ml-1.5 text-[10px] font-semibold text-ink-muted">
                        (Reagendada)
                      </span>
                    )}
                  </p>
                  {item.contextLabel && (
                    <p className="truncate text-[13px] leading-[18px] font-medium text-ink-muted">
                      {item.contextLabel}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center px-2 py-1 text-foreground">
                  <ArrowRight className="size-4" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
