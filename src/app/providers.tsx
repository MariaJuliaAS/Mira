import type { ReactNode } from 'react'

// Providers globais (QueryClient, AuthProvider etc.) entrarão aqui.
export function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>
}
