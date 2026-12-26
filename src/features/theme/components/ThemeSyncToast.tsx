import { AlertCircle, X } from 'lucide-react'

interface ThemeSyncToastProps {
  message: string | null
  onDismiss: () => void
}

export function ThemeSyncToast({ message, onDismiss }: ThemeSyncToastProps) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-[16px] border border-border bg-card px-4 py-3 text-sm text-foreground shadow-float"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-butter-text" />
      <p className="flex-1 leading-snug text-ink-muted">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar aviso"
        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-subtle transition-colors hover:bg-sand-100 hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}
