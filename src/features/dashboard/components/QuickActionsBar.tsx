import { Link } from 'react-router-dom'
import { Bookmark, Library, Play, Plus, Target } from 'lucide-react'

interface QuickActionsBarProps {
  hasActiveSession: boolean
  onAddActivity: () => void
  onAddBook: () => void
  onAddGoal: () => void
}

const secondaryButtonClass =
  'inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[10px] border border-border bg-white px-[15px] text-[13px] leading-4 font-semibold text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

export function QuickActionsBar({
  hasActiveSession,
  onAddActivity,
  onAddBook,
  onAddGoal,
}: QuickActionsBarProps) {
  return (
    <section aria-label="Ações rápidas" className="flex flex-wrap items-center gap-2.5">
      <Link
        to="/sessoes/nova"
        className="inline-flex h-[42px] items-center gap-[9px] rounded-3xl bg-primary px-5 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <Play className="size-[13px] fill-current stroke-[1.8]" />
        <span>{hasActiveSession ? 'Retomar sessão' : 'Iniciar sessão de estudo'}</span>
      </Link>

      <button type="button" onClick={onAddActivity} className={secondaryButtonClass}>
        <Plus className="size-[15px] text-foreground" />
        <span>Adicionar atividade</span>
      </button>

      <Link to="/cursos/novo" className={secondaryButtonClass}>
        <Bookmark className="size-[15px] text-foreground" />
        <span>Cadastrar curso</span>
      </Link>

      <button type="button" onClick={onAddBook} className={secondaryButtonClass}>
        <Library className="size-[15px] text-foreground" />
        <span>Adicionar livro</span>
      </button>

      <button type="button" onClick={onAddGoal} className={secondaryButtonClass}>
        <Target className="size-[15px] text-foreground" />
        <span>Cadastrar objetivo</span>
      </button>
    </section>
  )
}
