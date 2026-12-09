import { useState, type ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from 'cn'

export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        className={cn(
          'pr-20',
          !visible && 'text-[18px] tracking-[0.18em]',
          className,
        )}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-3.5 cursor-pointer text-sm font-semibold text-foreground transition-opacity hover:opacity-75"
      >
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}
