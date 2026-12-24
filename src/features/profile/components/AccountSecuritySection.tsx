import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { AccountSecuritySectionProps } from '../types'
import { DeleteAccountModal } from './DeleteAccountModal'

export function AccountSecuritySection({
  summaryStats,
}: AccountSecuritySectionProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  return (
    <section
      aria-labelledby="account-security-heading"
      className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] lg:gap-12"
    >
      <div>
        <h2
          id="account-security-heading"
          className="font-heading text-[24px] leading-[30px] font-extrabold tracking-[-0.03em] text-ink"
        >
          Segurança e conta
        </h2>
        <p className="mt-1.5 text-[14px] leading-[20px] text-ink-muted">
          Encerramento definitivo da conta.
        </p>
      </div>

      <div className="rounded-[24px] bg-danger-bg p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h3 className="font-heading text-[20px] leading-[24px] font-extrabold tracking-[-0.03em] text-ink">
              Excluir minha conta
            </h3>
            <p className="mt-1.5 text-[14px] leading-[20px] text-ink-muted">
              Remove permanentemente seus objetivos, cursos, atividades e
              histórico de sessões.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-border bg-white px-5 text-[14px] font-bold text-danger transition-colors hover:border-border-strong hover:bg-white/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Excluir conta
          </button>
        </div>
      </div>

      <DeleteAccountModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        summaryStats={summaryStats}
      />
    </section>
  )
}
