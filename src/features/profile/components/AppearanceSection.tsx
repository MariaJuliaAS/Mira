import { Moon, Sun } from 'lucide-react'
import { cn } from 'cn'
import { useTheme } from '@/features/theme/context'

const THEME_OPTIONS = [
  {
    value: 'light',
    label: 'Claro',
    description: 'Fundo claro e quente para estudar durante o dia.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Escuro',
    description: 'Superfícies escuras para reduzir o cansaço visual.',
    icon: Moon,
  },
] as const

export function AppearanceSection() {
  const { theme, setTheme } = useTheme()

  return (
    <section
      aria-labelledby="appearance-heading"
      className="grid grid-cols-1 gap-6 border-b border-line pb-9 lg:grid-cols-[280px_1fr] lg:gap-12"
    >
      <div>
        <h2
          id="appearance-heading"
          className="font-heading text-[24px] leading-[30px] font-extrabold tracking-[-0.03em] text-ink"
        >
          Aparência
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Escolha entre modo claro e modo escuro para usar a Mira com mais conforto.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="appearance-heading"
        className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {THEME_OPTIONS.map(({ value, label, description, icon: Icon }) => {
          const isSelected = theme === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setTheme(value)}
              className={cn(
                'flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-colors',
                isSelected
                  ? 'border-butter-700 bg-butter-100'
                  : 'border-border bg-white hover:bg-sand-100/60',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px]',
                  isSelected
                    ? 'bg-primary text-ink'
                    : 'bg-sand-100 text-ink-muted',
                )}
              >
                <Icon className="size-[18px] stroke-[1.9]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">
                  {label}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                  {description}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
