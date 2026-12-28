import { useRef, useState, type ChangeEvent } from 'react'
import { AlertCircle, Camera, Loader2, Trash2 } from 'lucide-react'
import { UserAvatar } from '@/components/UserAvatar'
import { removeProfileAvatar, uploadProfileAvatar } from '../api'
import { validateAvatarFile } from '../schemas'
import type { ProfileSummaryCardProps } from '../types'
import { formatMemberSincePt, formatTotalStudiedLabel } from '../utils'

export function ProfileSummaryCard({
  profile,
  email,
  stats,
  isStatsLoading,
  statsError,
  onProfileUpdated,
}: ProfileSummaryCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [avatarError, setAvatarError] = useState<string | null>(null)

  const isBusy = isUploading || isRemoving
  const memberSince = formatMemberSincePt(profile.created_at)
  const hasAvatar = Boolean(profile.avatar_path)

  const handleOpenFilePicker = () => {
    if (isBusy) return
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setAvatarError(null)
    const validationError = validateAvatarFile(file)
    if (validationError) {
      setAvatarError(validationError)
      return
    }

    setIsUploading(true)
    try {
      await uploadProfileAvatar(profile.id, file, profile.avatar_path)
      await onProfileUpdated()
    } catch (error) {
      setAvatarError(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar a foto de perfil.',
      )
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    if (isBusy || !profile.avatar_path) return

    setAvatarError(null)
    setIsRemoving(true)
    try {
      await removeProfileAvatar(profile.id, profile.avatar_path)
      await onProfileUpdated()
    } catch (error) {
      setAvatarError(
        error instanceof Error
          ? error.message
          : 'Não foi possível remover a foto de perfil.',
      )
    } finally {
      setIsRemoving(false)
    }
  }

  const streakLabel =
    stats.longestStreakDays === 1
      ? '1 dia'
      : `${stats.longestStreakDays} dias`

  return (
    <section
      aria-label="Resumo do perfil"
      className="rounded-3xl bg-butter-100 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <UserAvatar
            name={profile.full_name}
            avatarPath={profile.avatar_path}
            size="lg"
          />

          <div className="min-w-0">
            <h2 className="truncate font-heading text-[22px] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[24px]">
              {profile.full_name}
            </h2>
            <p className="mt-1 truncate text-sm text-ink-muted">
              {email}
              {memberSince ? ` · ${memberSince}` : ''}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Selecionar foto de perfil"
                disabled={isBusy}
              />

              <button
                type="button"
                onClick={handleOpenFilePicker}
                disabled={isBusy}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-border-strong hover:bg-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="size-3.5" aria-hidden="true" />
                )}
                {isUploading ? 'Enviando foto...' : 'Alterar foto de perfil'}
              </button>

              {hasAvatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isBusy}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger/30 hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRemoving ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  )}
                  {isRemoving ? 'Removendo...' : 'Remover foto'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-ink/10 pt-5 sm:gap-8 lg:shrink-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div>
            {isStatsLoading ? (
              <div
                aria-hidden="true"
                className="h-8 w-16 animate-pulse rounded-lg bg-ink/10"
              />
            ) : (
              <p className="font-heading text-[24px] font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums sm:text-[30px]">
                {statsError ? '—' : formatTotalStudiedLabel(stats.totalMinutes)}
              </p>
            )}
            <p className="mt-1.5 text-xs font-medium text-ink-muted">
              Total estudado
            </p>
          </div>

          <div>
            {isStatsLoading ? (
              <div
                aria-hidden="true"
                className="h-8 w-12 animate-pulse rounded-lg bg-ink/10"
              />
            ) : (
              <p className="font-heading text-[24px] font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums sm:text-[30px]">
                {statsError ? '—' : stats.totalSessions}
              </p>
            )}
            <p className="mt-1.5 text-xs font-medium text-ink-muted">Sessões</p>
          </div>

          <div>
            {isStatsLoading ? (
              <div
                aria-hidden="true"
                className="h-8 w-16 animate-pulse rounded-lg bg-ink/10"
              />
            ) : (
              <p className="font-heading text-[24px] font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums sm:text-[30px]">
                {statsError ? '—' : streakLabel}
              </p>
            )}
            <p className="mt-1.5 text-xs font-medium text-ink-muted">
              Maior sequência
            </p>
          </div>
        </div>
      </div>

      {avatarError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-danger/20 bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{avatarError}</span>
        </div>
      )}

      {!isStatsLoading && statsError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-danger/20 bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{statsError}</span>
        </div>
      )}
    </section>
  )
}
