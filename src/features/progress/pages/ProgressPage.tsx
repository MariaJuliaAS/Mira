import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { cn } from 'cn'
import { ConsistencyTab } from '../components/ConsistencyTab'
import { ReportsTab } from '../components/ReportsTab'
import { useProgressData } from '../hooks/useProgressData'
import type { ProgressTab } from '../types'
import { formatMonthYearPt, getMonthDelta } from '../utils/progress'

export function ProgressPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab: ProgressTab =
    searchParams.get('aba') === 'relatorios' ? 'reports' : 'consistency'

  const { sessions, goalHistory, goals, finishedBooks, todayIso, isLoading, error, refetch } =
    useProgressData()

  const [todayYear, todayMonth] = todayIso.split('-').map(Number)
  const [cursor, setCursor] = useState({ year: todayYear, month: todayMonth })
  const selectedMonthLabel = useMemo(
    () => formatMonthYearPt(cursor.year, cursor.month).toUpperCase(),
    [cursor.year, cursor.month],
  )

  const handleTabChange = (tab: ProgressTab) => {
    setSearchParams(tab === 'reports' ? { aba: 'relatorios' } : {}, { replace: true })
  }

  return (
    <div className="mx-auto flex w-full max-w-[1176px] flex-col gap-9 px-5 py-8 sm:px-8 lg:px-14 lg:pt-10 lg:pb-14">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] leading-4 font-medium tracking-[0.08em] text-ink-muted uppercase">
            {activeTab === 'consistency'
              ? `Progresso · ${selectedMonthLabel}`
              : 'Progresso · Relatórios'}
          </p>
          <h1 className="mt-2 font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            {activeTab === 'consistency'
              ? 'Consistência e evolução'
              : 'Desempenho e relatórios'}
          </h1>
          <p className="mt-2 text-[17px] leading-[22px] text-ink-muted">
            {activeTab === 'consistency'
              ? 'Mais importante que dias perfeitos é voltar para o ritmo.'
              : 'Veja onde seu tempo está rendendo mais ao longo das semanas.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Visões de progresso"
          className="inline-flex self-start rounded-full border border-line bg-cream p-1 sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'consistency'}
            onClick={() => handleTabChange('consistency')}
            className={cn(
              'cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors',
              activeTab === 'consistency'
                ? 'bg-primary text-foreground'
                : 'text-ink-muted hover:text-foreground',
            )}
          >
            Consistência
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => handleTabChange('reports')}
            className={cn(
              'cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors',
              activeTab === 'reports'
                ? 'bg-primary text-foreground'
                : 'text-ink-muted hover:text-foreground',
            )}
          >
            Desempenho e relatórios
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col gap-6">
          <div className="h-[130px] animate-pulse rounded-[20px] bg-butter-100" />
          <div className="h-[340px] animate-pulse rounded-[20px] bg-sand-100" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-border bg-white p-6">
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-foreground transition-colors hover:bg-butter-600"
          >
            <RefreshCw className="size-3.5" />
            Tentar novamente
          </button>
        </div>
      ) : activeTab === 'consistency' ? (
        <ConsistencyTab
          sessions={sessions}
          goalHistory={goalHistory}
          finishedBooks={finishedBooks}
          todayIso={todayIso}
          selectedYear={cursor.year}
          selectedMonth={cursor.month}
          onShiftMonth={(delta) =>
            setCursor((prev) => getMonthDelta(prev.year, prev.month, delta))
          }
        />
      ) : (
        <ReportsTab sessions={sessions} goals={goals} todayIso={todayIso} />
      )}
    </div>
  )
}
