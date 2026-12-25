import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { SessionAmbientAudioProvider } from '@/features/sessions/audio/SessionAmbientAudioProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SessionAmbientAudioProvider>{children}</SessionAmbientAudioProvider>
    </AuthProvider>
  )
}
