import { useState } from 'react'
import { AlertCircle, RefreshCw, X } from 'lucide-react'
import { CreateGoalModal } from '@/features/goals/components/CreateGoalModal'
import { BookFormModal } from '@/features/library/components/BookFormModal'
import { ActivityFormModal } from '@/features/planning/components/ActivityFormModal'
import { RescheduleActivityModal } from '@/features/planning/components/RescheduleActivityModal'
import type { Activity } from '@/features/planning/types'
import { CancelActivityModal } from '../components/CancelActivityModal'
import { CoursesAndBooksSection } from '../components/CoursesAndBooksSection'
import { DailyPlanningSection } from '../components/DailyPlanningSection'
import { QuickActionsBar } from '../components/QuickActionsBar'
import { ShameCornerSection } from '../components/ShameCornerSection'
import { WeeklySummaryAndConsistencySection } from '../components/WeeklySummaryAndConsistencySection'
import { useDashboardData } from '../hooks/useDashboardData'

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-9 animate-pulse">
      <div className="flex flex-wrap gap-3">
        <div className="h-[42px] w-52 rounded-full bg-sand-100" />
        <div className="h-[42px] w-40 rounded-xl bg-sand-100" />
        <div className="h-[42px] w-36 rounded-xl bg-sand-100" />
        <div className="h-[42px] w-36 rounded-xl bg-sand-100" />
        <div className="h-[42px] w-40 rounded-xl bg-sand-100" />
      </div>
      <div className="h-44 rounded-2xl bg-sand-100/70" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-sand-100/70" />
        <div className="h-64 rounded-2xl bg-sand-100/70" />
      </div>
      <div className="h-72 rounded-[20px] bg-sand-100/70" />
    </div>
  )
}

export function DashboardPage() {
  const {
    todayIso,
    snapshot,
    viewModel,
    isLoading,
    error,
    actionError,
    busyActivityId,
    clearActionError,
    reload,
    completeActivity,
    cancelActivity,
  } = useDashboardData()

  const [activityModalOpen, setActivityModalOpen] = useState(false)
  const [bookModalOpen, setBookModalOpen] = useState(false)
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [rescheduleTarget, setRescheduleTarget] = useState<Activity | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Activity | null>(null)

  const handleConfirmCancel = async (activity: Activity) => {
    setCancelTarget(null)
    await cancelActivity(activity.id)
  }

  return (
    <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-9 px-6 py-8 sm:px-10 sm:py-10">
      {isLoading && !viewModel ? (
        <DashboardSkeleton />
      ) : error && !viewModel ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-danger/25 bg-danger-bg p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-danger" />
            <div>
              <p className="text-sm font-semibold text-danger">
                Não foi possível carregar o Dashboard
              </p>
              <p className="mt-1 text-xs text-danger/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void reload()}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-danger/30 bg-white px-4 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg"
          >
            <RefreshCw className="size-3.5" />
            <span>Tentar novamente</span>
          </button>
        </div>
      ) : viewModel ? (
        <>
          {actionError && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/25 bg-danger-bg px-4 py-3 text-sm text-danger">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={clearActionError}
                aria-label="Fechar aviso"
                className="cursor-pointer rounded-md p-1 hover:bg-danger/10"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          <QuickActionsBar
            hasActiveSession={viewModel.hasActiveSession}
            onAddActivity={() => setActivityModalOpen(true)}
            onAddBook={() => setBookModalOpen(true)}
            onAddGoal={() => setGoalModalOpen(true)}
          />

          <DailyPlanningSection
            todayLabel={viewModel.todayLabel}
            items={viewModel.dailyPlanning}
            onAddActivity={() => setActivityModalOpen(true)}
          />

          <ShameCornerSection
            items={viewModel.shameCornerItems}
            totalCount={viewModel.shameCornerTotalCount}
            busyActivityId={busyActivityId}
            onComplete={(id) => void completeActivity(id)}
            onReschedule={(activity) => setRescheduleTarget(activity)}
            onRequestCancel={(activity) => setCancelTarget(activity)}
          />

          <CoursesAndBooksSection
            courses={viewModel.courses}
            books={viewModel.books}
            onAddBook={() => setBookModalOpen(true)}
          />

          <WeeklySummaryAndConsistencySection
            weeklySummary={viewModel.weeklySummary}
            consistency={viewModel.consistency}
          />
        </>
      ) : null}

      <ActivityFormModal
        open={activityModalOpen}
        activity={null}
        initialDate={todayIso}
        goals={snapshot?.goals ?? []}
        courses={snapshot?.courses ?? []}
        onClose={() => setActivityModalOpen(false)}
        onSaved={() => {
          setActivityModalOpen(false)
          void reload()
        }}
      />

      {bookModalOpen && (
        <BookFormModal
          open={bookModalOpen}
          onClose={() => setBookModalOpen(false)}
          onSaved={() => {
            setBookModalOpen(false)
            void reload()
          }}
        />
      )}

      <CreateGoalModal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onCreated={() => {
          setGoalModalOpen(false)
          void reload()
        }}
      />

      <RescheduleActivityModal
        open={Boolean(rescheduleTarget)}
        activity={rescheduleTarget}
        todayIso={todayIso}
        onClose={() => setRescheduleTarget(null)}
        onUpdated={() => {
          setRescheduleTarget(null)
          void reload()
        }}
      />

      <CancelActivityModal
        open={Boolean(cancelTarget)}
        activity={cancelTarget}
        isSubmitting={Boolean(cancelTarget && busyActivityId === cancelTarget.id)}
        onClose={() => setCancelTarget(null)}
        onConfirm={(activity) => void handleConfirmCancel(activity)}
      />
    </div>
  )
}
