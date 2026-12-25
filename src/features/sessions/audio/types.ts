export type AmbientAudioMode = 'none' | 'lofi' | 'brown_noise'

export type AmbientAudioStatus =
  | 'inactive'
  | 'armed'
  | 'playing'
  | 'paused'
  | 'muted'
  | 'error'

export interface AmbientAudioEngine {
  unlock: () => Promise<void>
  start: (mode: Exclude<AmbientAudioMode, 'none'>, volume: number) => Promise<void>
  stop: () => void
  setVolume: (volume: number) => void
  dispose: () => void
}

export interface SessionAmbientAudioController {
  mode: AmbientAudioMode
  volume: number
  isMuted: boolean
  isPlaying: boolean
  status: AmbientAudioStatus
  error: string | null
  selectMode: (
    mode: AmbientAudioMode,
    options?: { autoplay?: boolean },
  ) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  togglePlayPause: () => void
  onSessionStarted: () => void
  unlock: () => void
  retry: () => void
  reset: () => void
}
