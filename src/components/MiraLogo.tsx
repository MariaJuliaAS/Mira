interface MiraLogoProps {
  variant?: 'square' | 'circle'
}

export function MiraLogo({ variant = 'square' }: MiraLogoProps) {
  if (variant === 'circle') {
    return (
      <div className="flex items-center gap-2.5">
        <div className="flex size-7.5 items-center justify-center rounded-full bg-primary">
          <div className="size-3 rounded-full bg-foreground" />
        </div>
        <span className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
          mira
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
        <div className="size-3.5 rounded-full bg-foreground" />
      </div>
      <span className="font-heading text-[28px] leading-8.5 font-extrabold tracking-[-0.02em] text-foreground">
        mira
      </span>
    </div>
  )
}
