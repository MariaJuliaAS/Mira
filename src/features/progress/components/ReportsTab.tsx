import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from 'cn'
import type { ProgressGoal, ProgressSession, ReportPeriod } from '../types'
import { computePerformanceReport, formatMinutesLabel } from '../utils/progress'
import { AccuracyEvolutionLineChart } from './ProgressCharts'

const PERIOD_OPTIONS: { id: ReportPeriod; label: string }[] = [
  { id: 'this_week', label: 'Esta semana' },
  { id: 'last_30_days', label: 'Últimos 30 dias' },
  { id: 'last_3_months', label: 'Últimos 3 meses' },
]

interface ReportsTabProps {
  sessions: ProgressSession[]
  goals: ProgressGoal[]
  todayIso: string
}

export function ReportsTab({ sessions, goals, todayIso }: ReportsTabProps) {
  const [period, setPeriod] = useState<ReportPeriod>('last_30_days')
  const [selectedGoalId, setSelectedGoalId] = useState<string>('all')

  const report = useMemo(
    () => computePerformanceReport(sessions, goals, todayIso, period, selectedGoalId),
    [sessions, goals, todayIso, period, selectedGoalId],
  )

  return (
    <div className="flex flex-col gap-9">
      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Período do relatório" className="flex flex-wrap gap-2">
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setPeriod(option.id)}
              className={cn(
                'h-9 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors',
                period === option.id
                  ? 'bg-primary text-foreground'
                  : 'border border-border bg-white text-ink-muted hover:border-border-strong hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <select
            aria-label="Filtrar por objetivo"
            value={selectedGoalId}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="h-9 cursor-pointer appearance-none rounded-full border border-border bg-white pr-9 pl-4 text-xs font-semibold text-foreground outline-none transition-colors hover:border-border-strong focus:border-foreground"
          >
            <option value="all">Objetivo: Todos</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                Objetivo: {goal.title}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink-muted" />
        </div>
      </div>

      {/* KPIs principais + métricas complementares */}
      <div className="flex flex-col">
        <section
          aria-label="Indicadores principais de desempenho"
          className="grid grid-cols-1 gap-6 rounded-[20px] bg-butter-100 px-6 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-7"
        >
          <div className="lg:pr-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Horas estudadas</p>
            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span className="font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
                {formatMinutesLabel(report.totalMinutes)}
              </span>
              {report.deltaPercent !== null && (
                <span
                  className={cn(
                    'text-xs font-bold tabular-nums',
                    report.deltaPercent >= 0 ? 'text-success-text' : 'text-danger',
                  )}
                >
                  {report.deltaPercent >= 0 ? `+${report.deltaPercent}%` : `${report.deltaPercent}%`}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-4 text-ink-muted">vs. período anterior</p>
          </div>

          <div className="lg:border-l lg:border-line lg:px-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Sessões</p>
            <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {report.sessionCount}
            </p>
            <p className="mt-1 text-xs leading-4 text-ink-muted tabular-nums">
              média de {formatMinutesLabel(report.avgSessionMinutes)} / sessão
            </p>
          </div>

          <div className="lg:border-l lg:border-line lg:px-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Dias estudados</p>
            <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {report.studiedDaysCount} {report.studiedDaysCount === 1 ? 'dia' : 'dias'}
            </p>
            <p className="mt-1 text-xs leading-4 text-ink-muted">{report.periodDaysLabel}</p>
          </div>

          <div className="lg:border-l lg:border-line lg:pl-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Revisões</p>
            <p className="mt-1.5 font-heading text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {report.reviewCount}
            </p>
            <p className="mt-1 text-xs leading-4 text-ink-muted tabular-nums">
              {report.reviewPercent}% do total
            </p>
          </div>
        </section>

        {/* Faixa secundária: páginas, vídeos e questões */}
        <section
          aria-label="Métricas complementares"
          className="grid grid-cols-1 gap-5 border-b border-line py-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0"
        >
          <div className="lg:pr-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Páginas lidas</p>
            <p className="mt-1 font-heading text-[26px] leading-[32px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {report.pagesRead}
            </p>
          </div>

          <div className="lg:border-l lg:border-line lg:px-6">
            <p className="text-xs leading-4 font-medium text-ink-muted">Vídeos assistidos</p>
            <p className="mt-1 font-heading text-[26px] leading-[32px] font-extrabold tracking-[-0.03em] text-foreground tabular-nums">
              {formatMinutesLabel(report.videoMinutes)}
            </p>
          </div>

          <div className="sm:col-span-2 lg:border-l lg:border-line lg:pl-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs leading-4 font-medium text-ink-muted">
                Desempenho em questões
              </p>
              <span className="text-xs font-semibold text-success-text tabular-nums">
                {report.accuracyPercent !== null ? `${report.accuracyPercent}% de acertos` : '—'}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs text-ink-muted tabular-nums">
              <strong className="font-heading text-[26px] leading-[32px] font-extrabold tracking-[-0.03em] text-foreground">
                {report.questionsTotal}
              </strong>
              <span>
                resolvidas ·{' '}
                <span className="font-semibold text-success-text">
                  {report.questionsCorrect} corretas
                </span>{' '}
                ·{' '}
                <span className="font-semibold text-danger">
                  {report.questionsIncorrect} incorretas
                </span>
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* Tempo por objetivo + Evolução dos acertos */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <h2 className="font-heading text-xl leading-6 font-extrabold tracking-[-0.03em] text-foreground">
            Tempo por objetivo
          </h2>

          {report.timeByGoal.length > 0 ? (
            <ul className="flex flex-col gap-4">
              {report.timeByGoal.map((item, idx) => (
                <li key={item.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-semibold text-foreground">{item.title}</span>
                    <span className="shrink-0 font-semibold text-foreground tabular-nums">
                      {formatMinutesLabel(item.minutes)} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-sand-100">
                    <div
                      style={{ width: `${Math.max(4, item.percent)}%` }}
                      className={cn(
                        'h-full rounded-full',
                        idx === 0
                          ? 'bg-butter-600'
                          : idx === 1
                            ? 'bg-butter-500'
                            : 'bg-border-strong',
                      )}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-xs text-ink-muted">
              Nenhuma sessão concluída neste período.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-7 lg:border-l lg:border-line lg:pl-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl leading-6 font-extrabold tracking-[-0.03em] text-foreground">
              Evolução dos acertos
            </h2>
            {report.accuracyPoints.length >= 2 && (
              <span className="text-xs font-semibold text-success-text tabular-nums">
                {report.firstAccuracyPercent}% → {report.lastAccuracyPercent}%
              </span>
            )}
            {report.accuracyPoints.length === 1 && (
              <span className="text-xs font-semibold text-success-text tabular-nums">
                {report.firstAccuracyPercent}%
              </span>
            )}
          </div>

          {report.accuracyPoints.length > 0 ? (
            <>
              <AccuracyEvolutionLineChart points={report.accuracyPoints} />
              <p className="text-xs text-ink-subtle">
                Exibe apenas períodos em que houve resolução de questões registrada.
              </p>
            </>
          ) : (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-xs text-ink-muted">
              Nenhuma resolução de questões registrada neste período.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
