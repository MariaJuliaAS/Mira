import { createContext } from 'react'
import type { SessionAmbientAudioController } from './types'

export const DEFAULT_AMBIENT_VOLUME = 0.5

export const SessionAmbientAudioContext =
  createContext<SessionAmbientAudioController | null>(null)
