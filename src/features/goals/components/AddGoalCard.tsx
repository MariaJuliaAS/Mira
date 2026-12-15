import { Plus } from 'lucide-react'

interface AddGoalCardProps {
  onClick: () => void
}

export function AddGoalCard({ onClick }: AddGoalCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[188px] w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 p-7 text-center transition-colors hover:bg-butter-100/60"
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary text-foreground">
        <Plus className="size-5 stroke-[2.2]" />
      </span>
      <span className="font-heading text-[18px] leading-[22px] font-extrabold tracking-[-0.02em] text-foreground">
        Adicionar objetivo
      </span>
      <span className="mt-1.5 max-w-[300px] text-[13px] leading-[19px] text-ink-muted">
        Concurso, vaga, certificação ou residência: defina o que você quer alcançar.
      </span>
    </button>
  )
}
