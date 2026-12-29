import { cn } from 'cn'
import logoFull from '@/assets/logo/logo-mira-direita.png'

interface MiraLogoProps {
  className?: string
}

export function MiraLogo({ className }: MiraLogoProps) {
  return (
    <img
      src={logoFull}
      alt="Mira"
      width={108}
      height={36}
      className={cn('h-9 w-auto shrink-0 object-contain dark:invert dark:hue-rotate-180', className)}
    />
  )
}
