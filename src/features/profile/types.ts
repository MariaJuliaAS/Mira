import type { Profile } from '@/features/auth/api'

export interface ProfileSummaryStats {
  totalMinutes: number
  totalSessions: number
  longestStreakDays: number
}

export interface CurrentStudyGoals {
  dailyHoursGoal: number
  weeklyDaysGoal: number
  weeklyHoursGoal: number
  validFrom: string | null
}

export interface ProfilePageData {
  stats: ProfileSummaryStats
  studyGoals: CurrentStudyGoals | null
}

export interface UpdatePersonalInfoInput {
  fullName: string
  timezone: string
}

export interface UpdateStudyGoalsInput {
  dailyHoursGoal: number
  weeklyDaysGoal: number
  weeklyHoursGoal: number
}

export interface DeleteAccountResult {
  deleted: boolean
}

export interface TimezoneOption {
  value: string
  label: string
}

export interface ProfileSummaryCardProps {
  profile: Profile
  email: string
  stats: ProfileSummaryStats
  isStatsLoading: boolean
  statsError: string | null
  onProfileUpdated: () => Promise<void>
}

export interface PersonalInfoSectionProps {
  profile: Profile
  email: string
  onProfileUpdated: () => Promise<void>
}

export interface StudyGoalsSectionProps {
  initialGoals: CurrentStudyGoals | null
  isLoading: boolean
  onGoalsUpdated: () => Promise<void>
}

export interface AccountSecuritySectionProps {
  summaryStats: ProfileSummaryStats
}

export interface DeleteAccountModalProps {
  open: boolean
  onClose: () => void
  summaryStats: ProfileSummaryStats
}
