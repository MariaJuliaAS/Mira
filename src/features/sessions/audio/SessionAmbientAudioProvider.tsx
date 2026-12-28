import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  clampAudioVolume,
  createAmbientAudioEngine,
} from './ambientAudioEngine'
import {
  DEFAULT_AMBIENT_VOLUME,
  SessionAmbientAudioContext,
} from './context'
import type {
  AmbientAudioEngine,
  AmbientAudioMode,
  AmbientAudioStatus,
} from './types'

export function SessionAmbientAudioProvider({
  children,
}: {
  children: ReactNode
}) {
  const { user } = useAuth()
  const isAuthenticated = Boolean(user)

  const [mode, setMode] = useState<AmbientAudioMode>('none')
  const [volume, setVolumeState] = useState<number>(DEFAULT_AMBIENT_VOLUME)
  const [isMuted, setIsMuted] = useState<boolean>(false)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [isArmed, setIsArmed] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState<number>(0)

  const engineRef = useRef<AmbientAudioEngine | null>(null)
  const volumeRef = useRef<number>(volume)

  const getEngine = useCallback((): AmbientAudioEngine => {
    if (!engineRef.current) {
      engineRef.current = createAmbientAudioEngine({
        onRuntimeError: (message) => {
          setError(message)
        },
      })
    }
    return engineRef.current
  }, [])

  const isAudible = !isMuted && volume > 0

  let status: AmbientAudioStatus
  if (!isAuthenticated || mode === 'none') {
    status = 'inactive'
  } else if (error !== null) {
    status = 'error'
  } else if (!isPlaying) {
    status = isArmed ? 'armed' : 'paused'
  } else if (!isAudible) {
    status = 'muted'
  } else {
    status = 'playing'
  }

  useEffect(() => {
    volumeRef.current = volume
    engineRef.current?.setVolume(isMuted ? 0 : volume)
  }, [volume, isMuted])

  useEffect(() => {
    let cancelled = false

    if (isAuthenticated && isPlaying && mode !== 'none' && isAudible) {
      const engine = getEngine()
      void engine.start(mode, volumeRef.current).catch((err: unknown) => {
        if (cancelled) return
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível reproduzir o áudio. Clique em tentar novamente ou siga sem som.',
        )
      })
    } else {
      engineRef.current?.stop()
    }

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, mode, isPlaying, isAudible, retryToken, getEngine])

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const unlock = useCallback(() => {
    if (mode === 'none' || isMuted || volumeRef.current <= 0) return
    void getEngine()
      .unlock()
      .catch(() => {})
  }, [mode, isMuted, getEngine])

  const selectMode = useCallback(
    (nextMode: AmbientAudioMode, options?: { autoplay?: boolean }) => {
      const autoplay = options?.autoplay ?? true
      setError(null)
      if (nextMode === 'none') {
        setMode('none')
        setIsPlaying(false)
        setIsArmed(false)
        return
      }

      setMode(nextMode)
      if (autoplay) {
        setIsArmed(false)
        setIsPlaying(true)
        void getEngine()
          .unlock()
          .catch(() => {})
      } else {
        setIsPlaying(false)
        setIsArmed(true)
      }
    },
    [getEngine],
  )

  const onSessionStarted = useCallback(() => {
    if (mode === 'none') return
    setError(null)
    setIsArmed(false)
    setIsPlaying(true)
    void getEngine()
      .unlock()
      .catch(() => {})
  }, [mode, getEngine])

  const togglePlayPause = useCallback(() => {
    if (mode === 'none') return
    setError(null)
    setIsArmed(false)
    setIsPlaying((prev) => !prev)
  }, [mode])

  const setVolume = useCallback((nextVolume: number) => {
    const safe = clampAudioVolume(nextVolume)
    setVolumeState(safe)
    if (safe > 0) {
      setIsMuted(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  const retry = useCallback(() => {
    setError(null)
    setIsArmed(false)
    setIsPlaying(true)
    void getEngine()
      .unlock()
      .catch(() => {})
    setRetryToken((prev) => prev + 1)
  }, [getEngine])

  const reset = useCallback(() => {
    engineRef.current?.stop()
    setMode('none')
    setVolumeState(DEFAULT_AMBIENT_VOLUME)
    setIsMuted(false)
    setIsPlaying(false)
    setIsArmed(false)
    setError(null)
  }, [])

  const value = useMemo(
    () => ({
      mode,
      volume,
      isMuted,
      isPlaying,
      status,
      error,
      selectMode,
      setVolume,
      toggleMute,
      togglePlayPause,
      onSessionStarted,
      unlock,
      retry,
      reset,
    }),
    [
      mode,
      volume,
      isMuted,
      isPlaying,
      status,
      error,
      selectMode,
      setVolume,
      toggleMute,
      togglePlayPause,
      onSessionStarted,
      unlock,
      retry,
      reset,
    ],
  )

  return (
    <SessionAmbientAudioContext.Provider value={value}>
      {children}
    </SessionAmbientAudioContext.Provider>
  )
}
