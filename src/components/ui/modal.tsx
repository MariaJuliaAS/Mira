import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from 'cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  ariaLabelledBy?: string
}

export function Modal({
  open,
  onClose,
  children,
  className,
  ariaLabelledBy,
}: ModalProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-sand-300/65 p-4 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        className={cn(
          'relative max-h-[calc(100vh-2rem)] w-full overflow-y-auto rounded-[28px] border border-line bg-white shadow-modal sm:max-h-[calc(100vh-3rem)]',
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
