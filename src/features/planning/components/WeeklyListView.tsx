import { Flag, Plus } from 'lucide-react'
import { cn } from 'cn'
import type { Activity } from '../types'
import {
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_PRIORITY_MAP,
  formatDurationPt,
  formatTimeShort,
  getDisplayActivityStatus,
} from '../utils'
import { ActivityStatusBadge } from './ActivityStatusBadge'

interface WeekDayListInfo {
  iso: string
  dayNumber: number
  longWeekday: string
}

interface WeeklyListViewProps {
  weekDays: WeekDayListInfo[]
  activities: Activity[]
  todayIso: string
  goalTitleById: Map<string, string>
  courseTitleById: Map<string, string>
  onSelectActivity: (activity: Activity, anchorRect: DOMRect) => void
  onAddForDate: (dateIso: string) => void
}

export function WeeklyListView({
  weekDays,
  activities,
  todayIso,
  goalTitleById,
  courseTitleById,
  onSelectActivity,
  onAddForDate,
}: WeeklyListViewProps) {
  return (
    <div className="flex flex-col gap-3">
      {weekDays.map((day) => {
        const isToday = day.iso === todayIso
        const dayActivities = activities.filter((a) => a.scheduled_date === day.iso)
        const totalMinutes = dayActivities.reduce(
          (sum, act) => sum + (act.estimated_minutes ?? 0),
          0,
        )
        const durationSummary = formatDurationPt(totalMinutes)
        const countLabel =
          dayActivities.length === 1
            ? '1 atividade'
            : `${dayActivities.length} atividades`

        return (
          <section
            key={day.iso}
            className={cn(
              'grid grid-cols-1 gap-4 px-5 py-5 transition-colors md:grid-cols-[156px_minmax(0,1fr)] md:items-start md:gap-6',
              isToday
                ? 'rounded-[24px] bg-butter-100/80'
                : 'border-b border-line bg-white last:border-b-0',
            )}
          >
            {/* Coluna esquerda: dia da semana + número + resumo */}
            <div className="flex items-center justify-between md:flex-col md:items-start md:gap-1.5">
              <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1.5">
                <span
                  className={cn(
                    'text-[11px] leading-4 font-semibold tracking-[0.06em] uppercase',
                    isToday ? 'text-butter-text' : 'text-ink-subtle',
                  )}
                >
                  {isToday ? `${day.longWeekday} · HOJE` : day.longWeekday}
                </span>

                <span
                  className={cn(
                    'flex items-center justify-center font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground',
                    isToday && 'size-10 rounded-full bg-primary text-[20px]',
                  )}
                >
                  {day.dayNumber}
                </span>
              </div>

              <span className="text-xs leading-4 text-ink-muted">
                {dayActivities.length === 0
                  ? 'Livre'
                  : durationSummary
                    ? `${durationSummary} · ${countLabel}`
                    : countLabel}
              </span>
            </div>

            {/* Coluna direita: itens do dia ou estado livre */}
            {dayActivities.length === 0 ? (
              <div className="flex items-center justify-between gap-4 rounded-[16px] border border-dashed border-border bg-white/70 px-5 py-3.5">
                <span className="text-sm text-ink-subtle">
                  Dia livre · nenhuma atividade planejada
                </span>
                <button
                  type="button"
                  onClick={() => onAddForDate(day.iso)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-sm font-semibold text-foreground transition-opacity hover:opacity-75"
                >
                  <Plus className="size-4 stroke-[2.2]" />
                  Adicionar
                </button>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-line-soft">
                {dayActivities.map((act) => {
                  const colorGroup =
                    ACTIVITY_COLOR_GROUP_MAP[
                      ACTIVITY_COLOR_GROUP_BY_TYPE[act.activity_type]
                    ]
                  const priorityInfo = ACTIVITY_PRIORITY_MAP[act.priority]
                  const displayStatus = getDisplayActivityStatus(act, todayIso)
                  const timeLabel = formatTimeShort(act.start_time)
                  const durationLabel = formatDurationPt(act.estimated_minutes)
                  const courseTitle = act.course_id
                    ? courseTitleById.get(act.course_id)
                    : null
                  const goalTitle = act.goal_id ? goalTitleById.get(act.goal_id) : null
                  const subtitle = [courseTitle, goalTitle].filter(Boolean).join(' · ')

                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={(e) =>
                        onSelectActivity(act, e.currentTarget.getBoundingClientRect())
                      }
                      className={cn(
                        'group flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors first:pt-1 last:pb-1 hover:bg-sand-100/40 sm:rounded-[12px] sm:px-2',
                        act.status === 'cancelled' && 'opacity-65',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span
                          aria-hidden
                          className={cn(
                            'h-10 w-1 shrink-0 rounded-full',
                            colorGroup.dotClass,
                          )}
                        />

                        <div className="w-[62px] shrink-0">
                          <p className="text-sm leading-5 font-semibold text-foreground">
                            {timeLabel ?? 'Sem hora'}
                          </p>
                          {durationLabel && (
                            <p className="text-xs leading-4 text-ink-subtle">
                              {durationLabel}
                            </p>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                'truncate text-[15px] leading-5 font-semibold text-foreground',
                                act.status === 'cancelled' && 'line-through',
                              )}
                            >
                              {act.title}
                            </p>
                            <span
                              title={`Prioridade ${priorityInfo.label.toLowerCase()}`}
                              className={cn(
                                'inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-white/80 px-2 py-0.5 text-[11px] leading-3.5 font-semibold',
                                priorityInfo.textClass,
                              )}
                            >
                              <Flag className="size-2.5 stroke-[2.2]" />
                              {priorityInfo.label}
                            </span>
                          </div>
                          {subtitle && (
                            <p className="mt-0.5 truncate text-[13px] leading-[18px] text-ink-muted">
                              {subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <ActivityStatusBadge status={displayStatus} />
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
