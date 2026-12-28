import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { WEEKDAYS_SHORT_UPPER_PT, formatDurationMinutes } from '@/lib/date'
import type { DashboardConsistencySummary, DashboardWeeklySummary } from '../types'

interface WeeklySummaryAndConsistencySectionProps {
  weeklySummary: DashboardWeeklySummary
  consistency: DashboardConsistencySummary
}

export function WeeklySummaryAndConsistencySection({
  weeklySummary,
  consistency,
}: WeeklySummaryAndConsistencySectionProps) {
  const studiedLabel =
    weeklySummary.totalMinutes === 0
      ? '0 min'
      : formatDurationMinutes(weeklySummary.totalMinutes)

  const avgLabel =
    weeklySummary.averageSessionMinutes !== null
      ? formatDurationMinutes(weeklySummary.averageSessionMinutes)
      : '—'

  return (
    <section
      aria-label="Resumo da semana e consistência"
      className="grid grid-cols-1 gap-10 pt-2 lg:grid-cols-2 lg:gap-0"
    >
      {/* Resumo da semana */}
      <div className="flex flex-col justify-between gap-5 lg:pr-12">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
            Resumo da semana
          </h2>
          <span className="text-xs leading-4 font-medium text-ink-muted">
            {weeklySummary.weekRangeLabel}
          </span>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-[64px] leading-[62px] font-extrabold tracking-tighter text-foreground tabular-nums">
              {studiedLabel}
            </span>
            <span className="text-[15px] leading-[18px] font-medium text-ink-muted">
              de {weeklySummary.goalHours}h de meta
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="h-3 w-full overflow-hidden rounded-md bg-butter-200">
              <div
                className="h-3 rounded-md bg-butter-600 transition-all"
                style={{ width: `${weeklySummary.percent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[13px] leading-4">
              <span className="font-bold text-foreground">
                {weeklySummary.percent}% da meta semanal
              </span>
              <span
                className={cn(
                  weeklySummary.isGoalMet
                    ? 'font-semibold text-success-text'
                    : 'text-ink-muted',
                )}
              >
                {weeklySummary.isGoalMet
                  ? 'Meta semanal atingida'
                  : `faltam ${formatDurationMinutes(weeklySummary.remainingMinutes)}`}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 border-t border-line pt-4">
          <div className="flex flex-col gap-0.5 pr-3">
            <p className="text-xs leading-4 font-medium text-ink-muted">Sessões</p>
            <p className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {weeklySummary.sessionCount}
            </p>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-line pl-5">
            <p className="text-xs leading-4 font-medium text-ink-muted">Dias estudados</p>
            <p className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {weeklySummary.studiedDaysCount}{' '}
              <span className="font-sans text-sm leading-[18px] font-medium tracking-[-0.03em] text-ink-muted">
                {weeklySummary.studiedDaysCount === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-line pl-5">
            <p className="text-xs leading-4 font-medium text-ink-muted">Tempo médio</p>
            <p className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {avgLabel}
              {weeklySummary.averageSessionMinutes !== null && (
                <span className="font-sans text-[13px] leading-4 font-medium tracking-[-0.03em] text-ink-muted">
                  {' '}
                  / sessão
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Consistência */}
      <div className="flex flex-col justify-between gap-4 lg:border-l lg:border-line lg:pl-12">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
            Consistência
          </h2>
          <span className="text-xs leading-4 font-semibold text-butter-text">
            Meta: {consistency.weeklyDaysGoal}{' '}
            {consistency.weeklyDaysGoal === 1 ? 'dia/semana' : 'dias/semana'}
          </span>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-row gap-8 sm:flex-col sm:gap-[18px]">
            <div className="flex flex-col gap-0.5">
              <p className="text-xs leading-4 font-medium text-ink-muted">Sequência atual</p>
              <p className="font-heading text-4xl leading-10 font-extrabold tracking-[-0.04em] text-foreground tabular-nums">
                {consistency.currentStreakDays}{' '}
                <span className="font-sans text-[15px] font-medium tracking-normal text-ink-muted">
                  {consistency.currentStreakDays === 1 ? 'dia' : 'dias'}
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-0.5">
              <p className="text-xs leading-4 font-medium text-ink-muted">Maior sequência</p>
              <p className="font-heading text-4xl leading-10 font-extrabold tracking-[-0.04em] text-foreground tabular-nums">
                {consistency.bestStreakDays}{' '}
                <span className="font-sans text-[15px] font-medium tracking-normal text-ink-muted">
                  {consistency.bestStreakDays === 1 ? 'dia' : 'dias'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-1.5">
            <div className="flex gap-2.5">
              {WEEKDAYS_SHORT_UPPER_PT.map((day, idx) => (
                <span
                  key={`${day}-${idx}`}
                  className="w-7 shrink-0 text-center text-[10px] leading-3 font-semibold text-ink-muted"
                >
                  {day.charAt(0)}
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              {consistency.weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex gap-2.5">
                  {week.map((cell) => (
                    <span
                      key={cell.isoDate}
                      title={cell.isoDate}
                      className={cn(
                        'size-7 shrink-0 rounded-[14px] transition-colors',
                        cell.state === 'studied' &&
                          (cell.isToday
                            ? 'border-2 border-foreground bg-butter-600'
                            : 'bg-butter-600'),
                        cell.state === 'rest' &&
                          (cell.isToday
                            ? 'border-2 border-foreground bg-white'
                            : 'bg-sand-100'),
                        cell.state === 'future' &&
                          'border-2 border-dashed border-[#D9CC95] bg-transparent dark:border-[#5C5338]',
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs leading-[17px] text-foreground">
            <span className="font-bold">
              {consistency.currentWeekStudiedDays} de {consistency.weeklyDaysGoal} dias
            </span>{' '}
            desta semana. Descanso fora da meta não quebra a sequência.
          </p>
          <Link
            to="/progresso"
            className="inline-flex items-center gap-1 text-xs font-semibold text-butter-text transition-colors hover:text-foreground"
          >
            <span>Ver progresso</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
