import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/context/AuthProvider'
import { SessionAmbientAudioProvider } from '@/features/sessions/audio/SessionAmbientAudioProvider'
import { ThemeProvider } from '@/features/theme/ThemeProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SessionAmbientAudioProvider>{children}</SessionAmbientAudioProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}
