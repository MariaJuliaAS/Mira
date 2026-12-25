const LOFI_TRACK_URLS = [
  '/audio/lofi/track-1.mp3',
  '/audio/lofi/track-2.mp3',
  '/audio/lofi/track-3.mp3',
  '/audio/lofi/track-4.mp3',
] as const

const AUTOPLAY_BLOCKED_ERROR =
  'O navegador bloqueou o início automático do som. Clique em tentar novamente.'
const STREAM_UNAVAILABLE_ERROR =
  'Não foi possível reproduzir o Lo-fi. Tente novamente ou use Ruído marrom.'

export interface LofiStreamPlayer {
  preload: () => void
  start: (volume: number) => Promise<void>
  setVolume: (volume: number) => void
  stop: () => void
  dispose: () => void
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.5
  return Math.min(1, Math.max(0, volume))
}

export function createLofiStreamPlayer(
  onRuntimeError?: (message: string) => void,
): LofiStreamPlayer {
  let audio: HTMLAudioElement | null = null
  let trackIndex = 0
  let runId = 0
  let isIntentionalStop = false

  const ensureAudio = (): HTMLAudioElement => {
    if (audio) return audio
    const el = new Audio()
    el.preload = 'auto'

    el.addEventListener('ended', () => {
      if (isIntentionalStop) return
      const currentRun = runId
      trackIndex = (trackIndex + 1) % LOFI_TRACK_URLS.length
      el.src = LOFI_TRACK_URLS[trackIndex]
      void el.play().catch(() => {
        if (currentRun !== runId || isIntentionalStop) return
        onRuntimeError?.(STREAM_UNAVAILABLE_ERROR)
      })
    })

    el.addEventListener('error', () => {
      if (isIntentionalStop || !audio?.src) return
      const currentRun = runId
      if (trackIndex + 1 < LOFI_TRACK_URLS.length) {
        trackIndex += 1
        el.src = LOFI_TRACK_URLS[trackIndex]
        void el.play().catch(() => {
          if (currentRun !== runId || isIntentionalStop) return
          onRuntimeError?.(STREAM_UNAVAILABLE_ERROR)
        })
      } else {
        onRuntimeError?.(STREAM_UNAVAILABLE_ERROR)
      }
    })

    audio = el
    return el
  }

  const applyVolume = (el: HTMLAudioElement, volume: number) => {
    const safe = clampVolume(volume)
    el.volume = safe
    el.muted = safe <= 0
  }

  const preload = () => {
    // Faixas locais em public/audio/lofi/ carregam sob demanda
  }

  const start = async (volume: number): Promise<void> => {
    const currentRun = ++runId
    isIntentionalStop = false
    const el = ensureAudio()
    applyVolume(el, volume)

    // Se já estava tocando a faixa atual e foi pausada pela sessão, retoma do mesmo ponto
    if (el.src && el.paused && !el.ended) {
      try {
        await el.play()
        if (currentRun !== runId) {
          isIntentionalStop = true
          el.pause()
        }
        return
      } catch (err: unknown) {
        if (currentRun !== runId) return
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          throw new Error(AUTOPLAY_BLOCKED_ERROR, { cause: err })
        }
      }
    }

    for (let attempt = 0; attempt < LOFI_TRACK_URLS.length; attempt += 1) {
      if (currentRun !== runId) return
      const idx = (trackIndex + attempt) % LOFI_TRACK_URLS.length
      const url = LOFI_TRACK_URLS[idx]

      try {
        el.src = url
        await el.play()
        if (currentRun !== runId) {
          isIntentionalStop = true
          el.pause()
          return
        }
        trackIndex = idx
        return
      } catch (err: unknown) {
        if (currentRun !== runId) return
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          throw new Error(AUTOPLAY_BLOCKED_ERROR, { cause: err })
        }
      }
    }

    throw new Error(STREAM_UNAVAILABLE_ERROR)
  }

  const setVolume = (volume: number) => {
    if (!audio) return
    applyVolume(audio, volume)
  }

  const stop = () => {
    runId += 1
    isIntentionalStop = true
    if (!audio) return
    try {
      audio.pause()
    } catch {
      // Ignora caso o elemento já tenha sido limpo
    }
  }

  const dispose = () => {
    stop()
    if (audio) {
      try {
        audio.removeAttribute('src')
        audio.load()
      } catch {
        // Ignora
      }
      audio = null
    }
  }

  return {
    preload,
    start,
    setVolume,
    stop,
    dispose,
  }
}
