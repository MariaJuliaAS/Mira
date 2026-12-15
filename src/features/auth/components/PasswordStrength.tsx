import { Check } from 'lucide-react'
import { cn } from 'cn'
import { PASSWORD_RULES } from '../schemas'

interface PasswordStrengthProps {
  password: string
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const results = PASSWORD_RULES.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }))

  const metCount = results.filter((r) => r.met).length
  const allMet = metCount === PASSWORD_RULES.length

  return (
    <div className="flex flex-col gap-2 pt-0.5">
      <div
        aria-label={`Força da senha: ${metCount} de ${PASSWORD_RULES.length} requisitos`}
        className="grid grid-cols-4 gap-2"
      >
        {PASSWORD_RULES.map((rule, index) => {
          const active = index < metCount
          return (
            <span
              key={rule.id}
              className={cn(
                'h-1.5 rounded-full transition-colors',
                active ? (allMet ? 'bg-success' : 'bg-butter-600') : 'bg-line',
              )}
            />
          )
        })}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {results.map((rule) => (
          <li key={rule.id} className="flex items-center gap-2 text-xs">
            <span
              aria-hidden
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-full transition-colors',
                rule.met
                  ? 'bg-success-bg text-success'
                  : 'border border-input bg-transparent',
              )}
            >
              {rule.met && <Check className="size-2.5 stroke-3" />}
            </span>
            <span
              className={cn(
                'leading-4 transition-colors',
                rule.met ? 'font-medium text-success-text' : 'text-muted-foreground',
              )}
            >
              {rule.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
