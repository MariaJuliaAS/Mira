export function PageLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando página"
      className="flex min-h-[60vh] w-full items-center justify-center bg-background p-8"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-sand-200 border-t-foreground" />
    </div>
  )
}
