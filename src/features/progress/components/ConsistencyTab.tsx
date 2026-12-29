import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import type {
  CalendarDayCell,
  HoursEvolutionMode,
  ProgressFinishedBook,
  ProgressSession,
  StudyGoalHistoryEntry,
} from '../types'
import { WEEKDAYS_SHORT_UPPER_PT } from '@/lib/date'
import {
  computeConsistencyViewModel,
  computeHoursEvolution,
  computeReadingEvolution,
  formatMinutesLabel,
} from '../utils/progress'
import { HoursEvolutionBarChart, ReadingEvolutionBarChart } from './ProgressCharts'

interface ConsistencyTabProps {
  sessions: ProgressSession[]
  goalHistory: StudyGoalHistoryEntry[]
  finishedBooks: ProgressFinishedBook[]
  todayIso: string
  selectedYear: number
  selectedMonth: number
  onShiftMonth: (delta: number) => void
}

function getDayCellClasses(cell: CalendarDayCell): string {
  if (cell.state === 'studied_goal') return 'bg-butter-600 text-foreground font-bold'
  if (cell.state === 'studied_light') return 'bg-primary text-primary-foreground font-semibold'
  if (cell.state === 'future') {
    return 'border border-line-soft bg-white text-ink-disabled font-medium'
  }
  return 'bg-sand-100 text-ink-muted font-medium'
}

export function ConsistencyTab({
  sessions,
  goalHistory,
  finishedBooks,
  todayIso,
  selectedYear,
  selectedMonth,
  onShiftMonth,
}: ConsistencyTabProps) {
  const [evolutionMode, setEvolutionMode] = useState<HoursEvolutionMode>('weeks')

  const vm = useMemo(
    () =>
      computeConsistencyViewModel(sessions, goalHistory, todayIso, selectedYear, selectedMonth),
    [sessions, goalHistory, todayIso, selectedYear, selectedMonth],
  )

  const evolution = useMemo(
    () => computeHoursEvolution(sessions, goalHistory, todayIso, evolutionMode),
    [sessions, goalHistory, todayIso, evolutionMode],
  )

  const readingEvolution = useMemo(
    () => computeReadingEvolution(sessions, finishedBooks, todayIso, evolutionMode),
    [sessions, finishedBooks, todayIso, evolutionMode],
  )

  return (
    <div className="flex flex-col gap-9">
      {/* Faixa de 5 KPIs */}
      <section
        aria-label="Indicadores de consistência"
        className="grid grid-cols-1 gap-6 rounded-[20px] bg-butter-100 px-6 py-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:px-7"
      >
        <div className="lg:pr-6">
          <p className="text-xs leading-4 font-medium text-ink-muted">Sequência atual</p>
          <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
            {vm.currentStreak} {vm.currentStreak === 1 ? 'dia' : 'dias'}
          </p>
          <p className="mt-1 text-xs leading-4 text-ink-muted">sem quebrar a meta</p>
        </div>

        <div className="lg:border-l lg:border-line lg:px-6">
          <p className="text-xs leading-4 font-medium text-ink-muted">Maior sequência</p>
          <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
            {vm.bestStreak} {vm.bestStreak === 1 ? 'dia' : 'dias'}
          </p>
          <p className="mt-1 text-xs leading-4 text-ink-muted">
            {vm.bestStreakMonthLabel ? `recorde em ${vm.bestStreakMonthLabel}` : 'sem recorde ainda'}
          </p>
        </div>

        <div className="lg:border-l lg:border-line lg:px-6">
          <p className="text-xs leading-4 font-medium text-ink-muted">Meta semanal</p>
          <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
            {vm.currentWeekValidDays} / {vm.currentWeeklyDaysGoal} dias
          </p>
          <p
            className={cn(
              'mt-1 text-xs leading-4 font-semibold',
              vm.isCurrentWeekGoalMet ? 'text-success-text' : 'text-butter-text',
            )}
          >
            {vm.isCurrentWeekGoalMet ? 'meta batida' : 'em andamento'}
          </p>
        </div>

        <div className="lg:border-l lg:border-line lg:px-6">
          <p className="text-xs leading-4 font-medium text-ink-muted">Dias válidos no mês</p>
          <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
            {vm.validDaysInMonth} {vm.validDaysInMonth === 1 ? 'dia' : 'dias'}
          </p>
          <p className="mt-1 text-xs leading-4 text-ink-muted">
            de {vm.elapsedDaysInMonth} {vm.elapsedDaysInMonth === 1 ? 'dia corrido' : 'dias corridos'}
          </p>
        </div>

        <div className="lg:border-l lg:border-line lg:pl-6">
          <p className="text-xs leading-4 font-medium text-ink-muted">Revisões no mês</p>
          <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
            {vm.monthReviewsCount}
          </p>
          <p className="mt-1 text-xs leading-4 text-ink-muted">
            {formatMinutesLabel(vm.monthReviewsMinutes)} dedicadas
          </p>
        </div>
      </section>

      {/* Calendário mensal + Estudo vs. Revisão & Histórico de semanas */}
      <section className="grid grid-cols-1 gap-8 border-b border-line pb-9 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
              {vm.monthTitle}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Mês anterior"
                onClick={() => onShiftMonth(-1)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:border-border-strong hover:bg-sand-100"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Próximo mês"
                disabled={!vm.canGoNextMonth}
                onClick={() => onShiftMonth(1)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:border-border-strong hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 px-1 text-center">
            {WEEKDAYS_SHORT_UPPER_PT.map((day) => (
              <span
                key={day}
                className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-subtle"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {vm.calendarWeeks.map((week) => (
              <div
                key={week.weekStart}
                className={cn(
                  'grid grid-cols-7 gap-2',
                  week.isCurrentWeek &&
                    '-mx-2 rounded-[18px] border border-dashed border-butter-dashed px-2 py-1.5',
                )}
              >
                {week.cells.map((cell, idx) =>
                  cell ? (
                    <div
                      key={cell.isoDate}
                      tabIndex={0}
                      title={
                        cell.sessionCount > 0
                          ? `${cell.dayNumber}: ${formatMinutesLabel(cell.totalMinutes)} (${cell.sessionCount} ${cell.sessionCount === 1 ? 'sessão' : 'sessões'})`
                          : `${cell.dayNumber}: sem sessões concluídas`
                      }
                      className={cn(
                        'group relative flex h-11 items-center justify-center rounded-[11px] text-sm tabular-nums transition-transform outline-none focus-visible:ring-2 focus-visible:ring-foreground',
                        getDayCellClasses(cell),
                        cell.isToday && 'ring-1.5 ring-foreground',
                      )}
                    >
                      {cell.dayNumber}
                      <span className="pointer-events-none absolute -top-9 left-1/2 z-20 hidden -translate-x-1/2 rounded-lg bg-foreground px-2.5 py-1 text-[11px] whitespace-nowrap text-butter-50 shadow-card group-hover:block group-focus-visible:block">
                        {cell.sessionCount > 0
                          ? `${formatMinutesLabel(cell.totalMinutes)} · ${cell.sessionCount} ${cell.sessionCount === 1 ? 'sessão' : 'sessões'}`
                          : cell.state === 'future'
                            ? 'Dia futuro'
                            : 'Dia de pausa'}
                      </span>
                    </div>
                  ) : (
                    <div key={`empty-${week.weekStart}-${idx}`} className="h-11" />
                  ),
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-[4px] bg-butter-500" />
              Dia estudado
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-[4px] bg-butter-600" />
              Meta diária batida
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-[4px] bg-sand-100" />
              Dia de pausa
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-[4px] border border-dashed border-butter-dashed" />
              Semana em andamento
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-[4px] border border-line-soft bg-white" />
              Dia futuro
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-7 lg:col-span-5 lg:border-l lg:border-line lg:pl-10">
          {/* Estudo vs. Revisão */}
          <div>
            <h3 className="font-heading text-xl leading-6 font-extrabold tracking-[-0.03em] text-foreground">
              Estudo vs. Revisão
            </h3>
            <p className="mt-1 text-xs leading-4 text-ink-muted">
              Distribuição das {vm.monthTotalSessions}{' '}
              {vm.monthTotalSessions === 1 ? 'sessão' : 'sessões'} deste mês
            </p>

            {vm.monthTotalSessions > 0 ? (
              <>
                <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-sand-100">
                  {vm.newStudyPercent > 0 && (
                    <div
                      style={{ width: `${vm.newStudyPercent}%` }}
                      className="h-full bg-butter-600"
                    />
                  )}
                  {vm.reviewPercent > 0 && (
                    <div
                      style={{ width: `${vm.reviewPercent}%` }}
                      className="h-full bg-success"
                    />
                  )}
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-foreground tabular-nums">
                      {vm.monthNewStudyCount}{' '}
                      {vm.monthNewStudyCount === 1 ? 'sessão' : 'sessões'} ({vm.newStudyPercent}%)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Estudo novo · {formatMinutesLabel(vm.monthNewStudyMinutes)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-success-text tabular-nums">
                      {vm.monthReviewsCount}{' '}
                      {vm.monthReviewsCount === 1 ? 'sessão' : 'sessões'} ({vm.reviewPercent}%)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Revisão · {formatMinutesLabel(vm.monthReviewsMinutes)}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-4 rounded-xl bg-sand-100 px-4 py-3 text-xs text-ink-muted">
                Nenhuma sessão concluída neste mês ainda.
              </p>
            )}
          </div>

          {/* Histórico de semanas */}
          <div>
            <h3 className="font-heading text-xl leading-6 font-extrabold tracking-[-0.03em] text-foreground">
              Histórico de semanas
            </h3>
            <ul className="mt-3 flex flex-col divide-y divide-line-soft">
              {vm.weeklyHistory.map((week) => (
                <li
                  key={week.weekStart}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-medium text-ink-muted">{week.label}</span>
                  <span
                    className={cn(
                      'font-semibold tabular-nums',
                      week.status === 'in_progress'
                        ? 'text-butter-text'
                        : week.status === 'met'
                          ? 'text-foreground'
                          : 'text-ink-muted',
                    )}
                  >
                    {week.validDays} / {week.goalDays} dias
                    {week.status === 'in_progress' && ' · em andamento'}
                    {week.status === 'met' && ' · meta batida'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="rounded-2xl bg-sand-100 px-4 py-3.5 text-xs leading-[18px] text-ink-muted">
            Um dia de descanso não apaga seu progresso. Sua sequência considera a meta semanal de
            dias cumprida, e o tom mais escuro destaca os dias em que você bateu sua meta diária.
          </p>
        </div>
      </section>

      {/* Evolução das horas */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
              Evolução das horas
            </h2>
            <p className="mt-1 text-sm text-ink-muted tabular-nums">
              {evolution.mode === 'weeks' ? (
                <>
                  Média das últimas 4 semanas:{' '}
                  <strong className="font-semibold text-foreground">
                    {formatMinutesLabel(evolution.recentAvgMinutes)}
                  </strong>
                  , contra {formatMinutesLabel(evolution.initialAvgMinutes)} nas primeiras 4 · meta
                  semanal de {evolution.weeklyHoursGoal}h
                </>
              ) : (
                <>
                  Média dos últimos 3 meses:{' '}
                  <strong className="font-semibold text-foreground">
                    {formatMinutesLabel(evolution.recentAvgMinutes)}
                  </strong>
                  , contra {formatMinutesLabel(evolution.initialAvgMinutes)} nos primeiros 3 · meta
                  semanal de {evolution.weeklyHoursGoal}h
                </>
              )}
            </p>
          </div>

          <div
            role="group"
            aria-label="Agrupamento da evolução das horas"
            className="inline-flex rounded-full border border-line bg-cream p-1"
          >
            {(
              [
                { id: 'weeks', label: 'Semanas' },
                { id: 'months', label: 'Meses' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setEvolutionMode(option.id)}
                className={cn(
                  'cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                  evolutionMode === option.id
                    ? 'bg-primary text-foreground'
                    : 'text-ink-muted hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <HoursEvolutionBarChart points={evolution.points} />
      </section>

      {/* Evolução da leitura */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl leading-[30px] font-extrabold tracking-[-0.03em] text-foreground">
              Evolução da leitura
            </h2>
            <p className="mt-1 text-sm text-ink-muted tabular-nums">
              <strong className="font-semibold text-foreground">
                {readingEvolution.totalPagesRead}
              </strong>{' '}
              {readingEvolution.totalPagesRead === 1 ? 'página lida' : 'páginas lidas'} no período
              {' · '}
              <strong className="font-semibold text-foreground">
                {readingEvolution.finishedBooksCount}
              </strong>{' '}
              {readingEvolution.finishedBooksCount === 1
                ? 'livro concluído'
                : 'livros concluídos'}
            </p>
          </div>
        </div>

        {readingEvolution.totalPagesRead === 0 && readingEvolution.finishedBooksCount === 0 ? (
          <p className="rounded-2xl bg-sand-100 px-5 py-6 text-center text-sm text-ink-muted">
            Nenhuma página lida ou livro concluído neste período ainda. Registre páginas lidas nas
            suas sessões de estudo ou conclua um livro na biblioteca para acompanhar sua evolução.
          </p>
        ) : (
          <ReadingEvolutionBarChart points={readingEvolution.points} />
        )}
      </section>
    </div>
  )
}
