import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Check, X } from 'lucide-react'
import { cn } from 'cn'
import type { Activity } from '@/features/planning/types'
import type { ShameCornerItem } from '../types'

interface ShameCornerSectionProps {
  items: ShameCornerItem[]
  totalCount: number
  busyActivityId: string | null
  onComplete: (activityId: string) => void
  onReschedule: (activity: Activity) => void
  onRequestCancel: (activity: Activity) => void
}

export function ShameCornerSection({
  items,
  totalCount,
  busyActivityId,
  onComplete,
  onReschedule,
  onRequestCancel,
}: ShameCornerSectionProps) {
  if (totalCount === 0) return null

  return (
    <section aria-label="Cantinho da Vergonha" className="flex flex-col">
      <div className="flex flex-col gap-1 pb-3.5">
        <div className="flex items-baseline gap-3">
          <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
            Cantinho da Vergonha
          </h2>
          <span className="text-[13px] leading-[18px] font-semibold text-danger">
            {totalCount} {totalCount === 1 ? 'pendência' : 'pendências'}
          </span>
        </div>
        <p className="text-[13px] leading-[18px] text-ink-muted">
          O que você combinou consigo mesma e ainda espera por você. Sem julgamento, só um
          empurrãozinho.
        </p>
      </div>

      <div className="divide-y divide-line border-t border-b border-line">
        {items.map((item) => {
          const isBusy = busyActivityId === item.activity.id
          return (
            <div
              key={item.activity.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-5 font-semibold text-foreground">
                  {item.activity.title}
                </p>
                <p className="mt-0.5 truncate text-[13px] leading-[18px] text-ink-muted">
                  {item.subtitle}
                </p>
              </div>

              <div className="flex items-center justify-between gap-5 sm:justify-end">
                <span
                  className={cn(
                    'shrink-0 text-[13px] leading-[18px] font-semibold sm:w-[130px] sm:text-right',
                    item.isTodayPending ? 'text-butter-text' : 'text-danger',
                  )}
                >
                  {item.badgeLabel}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onComplete(item.activity.id)}
                    title="Concluir atividade"
                    aria-label={`Concluir ${item.activity.title}`}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Check className="size-4 stroke-[2.4]" />
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onReschedule(item.activity)}
                    title="Reagendar atividade"
                    aria-label={`Reagendar ${item.activity.title}`}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Calendar className="size-[15px]" />
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRequestCancel(item.activity)}
                    title="Cancelar atividade"
                    aria-label={`Cancelar ${item.activity.title}`}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-sand-100 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X className="size-[15px]" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {totalCount > 5 && (
        <div className="mt-3 flex justify-end">
          <Link
            to="/planejamento"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-foreground"
          >
            <span>Ver todas as {totalCount} pendências no planejamento</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </section>
  )
}
