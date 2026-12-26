import { useAuth } from '@/features/auth/context/AuthContext'
import { AccountSecuritySection } from '../components/AccountSecuritySection'
import { AppearanceSection } from '../components/AppearanceSection'
import { PersonalInfoSection } from '../components/PersonalInfoSection'
import { ProfileSummaryCard } from '../components/ProfileSummaryCard'
import { StudyGoalsSection } from '../components/StudyGoalsSection'
import { useProfileData } from '../hooks/useProfileData'

export function ProfileSettingsPage() {
  const { profile, user, refreshProfile } = useAuth()
  const {
    summary,
    isSummaryLoading,
    summaryError,
    studyGoals,
    isGoalsLoading,
    goalsError,
    reloadGoals,
  } = useProfileData()

  const handleProfileUpdated = async () => {
    await refreshProfile()
  }

  const handleGoalsUpdated = async () => {
    await reloadGoals()
  }

  const email = user?.email ?? ''

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-9 px-6 py-8 lg:px-14 lg:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
          Perfil e configurações
        </h1>
        <p className="text-[15px] leading-[22px] text-ink-muted sm:text-[17px]">
          Gerencie seus dados pessoais, metas de estudo, aparência e segurança da conta.
        </p>
      </header>

      {!profile ? (
        <div className="rounded-[20px] border border-border bg-white p-6 text-sm text-ink-muted">
          Carregando informações do perfil...
        </div>
      ) : (
        <div className="flex flex-col gap-9">
          <ProfileSummaryCard
            profile={profile}
            email={email}
            stats={summary}
            isStatsLoading={isSummaryLoading}
            statsError={summaryError}
            onProfileUpdated={handleProfileUpdated}
          />

          <PersonalInfoSection
            profile={profile}
            email={email}
            onProfileUpdated={handleProfileUpdated}
          />

          <div className="flex flex-col gap-4">
            {goalsError && (
              <div
                role="alert"
                className="rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
              >
                {goalsError}
              </div>
            )}
            <StudyGoalsSection
              initialGoals={studyGoals}
              isLoading={isGoalsLoading}
              onGoalsUpdated={handleGoalsUpdated}
            />
          </div>

          <AppearanceSection />

          <AccountSecuritySection summaryStats={summary} />
        </div>
      )}
    </div>
  )
}
