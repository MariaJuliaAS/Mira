import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AddCourseCard() {
  return (
    <Link
      to="/cursos/novo"
      className="flex min-h-[320px] w-full flex-col items-center justify-center rounded-[22px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 p-7 text-center transition-colors hover:bg-butter-100/60"
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary text-foreground">
        <Plus className="size-5 stroke-[2.2]" />
      </span>
      <span className="font-heading text-[18px] leading-[22px] font-extrabold tracking-[-0.02em] text-foreground">
        Adicionar curso
      </span>
      <span className="mt-1.5 max-w-[240px] text-xs leading-[18px] text-ink-muted">
        Envie uma imagem de capa ou use uma capa padrão gerada pela Mira.
      </span>
    </Link>
  )
}
