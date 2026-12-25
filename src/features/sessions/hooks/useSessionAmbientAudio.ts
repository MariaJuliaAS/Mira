import { useContext } from 'react'
import { SessionAmbientAudioContext } from '../audio/context'
import type { SessionAmbientAudioController } from '../audio/types'

export function useSessionAmbientAudio(): SessionAmbientAudioController {
  const ctx = useContext(SessionAmbientAudioContext)
  if (!ctx) {
    throw new Error(
      'useSessionAmbientAudio deve ser usado dentro de SessionAmbientAudioProvider.',
    )
  }
  return ctx
}
