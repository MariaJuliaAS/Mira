import type { AmbientAudioEngine } from './types'
import { createLofiStreamPlayer } from './lofiStreamPlayer'

const UNSUPPORTED_BROWSER_ERROR =
  'Seu navegador não suporta reprodução de áudio ambiente.'
const PLAYBACK_BLOCKED_ERROR =
  'Não foi possível reproduzir o áudio. Clique em tentar novamente ou siga sem som.'

export function clampAudioVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.5
  return Math.min(1, Math.max(0, volume))
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    AudioContext?: typeof AudioContext
    webkitAudioContext?: typeof AudioContext
  }
  return win.AudioContext ?? win.webkitAudioContext ?? null
}

function createBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const durationSeconds = 6
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * durationSeconds)
  const buffer = ctx.createBuffer(2, length, sampleRate)
  const crossfadeSamples = Math.min(
    Math.floor(sampleRate * 0.2),
    Math.floor(length / 4),
  )

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch)
    let lastOut = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      lastOut = (lastOut + 0.02 * white) / 1.02
      data[i] = lastOut * 3.2
    }

    // Normaliza pico para ~0.35 evitando saturação
    let maxAbs = 0
    for (let i = 0; i < length; i += 1) {
      const abs = Math.abs(data[i])
      if (abs > maxAbs) maxAbs = abs
    }
    const scale = maxAbs > 0 ? 0.35 / maxAbs : 1
    for (let i = 0; i < length; i += 1) {
      data[i] *= scale
    }

    // Crossfade suave nas bordas para loop contínuo sem cliques
    for (let i = 0; i < crossfadeSamples; i += 1) {
      const t = i / crossfadeSamples
      const endIdx = length - crossfadeSamples + i
      data[i] = data[i] * t + data[endIdx] * (1 - t)
    }
  }

  return buffer
}

export function createAmbientAudioEngine(options?: {
  onRuntimeError?: (message: string) => void
}): AmbientAudioEngine {
  let ctx: AudioContext | null = null
  let masterGain: GainNode | null = null
  let activeNodes: AudioNode[] = []
  let activeSources: AudioBufferSourceNode[] = []

  const lofiPlayer = createLofiStreamPlayer(options?.onRuntimeError)

  const ensureContext = (): { ctx: AudioContext; masterGain: GainNode } => {
    if (ctx && masterGain) {
      return { ctx, masterGain }
    }
    const AudioCtx = getAudioContextConstructor()
    if (!AudioCtx) {
      throw new Error(UNSUPPORTED_BROWSER_ERROR)
    }
    ctx = new AudioCtx()
    masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0, ctx.currentTime)
    masterGain.connect(ctx.destination)
    return { ctx, masterGain }
  }

  const stopBrownNoise = () => {
    if (ctx && masterGain) {
      try {
        masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
      } catch {
        // Ignora caso o contexto já esteja fechado
      }
    }

    for (const source of activeSources) {
      try {
        source.stop()
      } catch {
        // Fonte já encerrada
      }
      try {
        source.disconnect()
      } catch {
        // Já desconectada
      }
    }
    activeSources = []

    for (const node of activeNodes) {
      try {
        node.disconnect()
      } catch {
        // Já desconectado
      }
    }
    activeNodes = []
  }

  const stop = () => {
    stopBrownNoise()
    lofiPlayer.stop()
  }

  const unlock = async () => {
    lofiPlayer.preload()
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume()
    }
  }

  const start = async (
    mode: 'lofi' | 'brown_noise',
    volume: number,
  ): Promise<void> => {
    const safeVol = clampAudioVolume(volume)

    if (mode === 'lofi') {
      stopBrownNoise()
      await lofiPlayer.start(safeVol)
      return
    }

    lofiPlayer.stop()
    const { ctx: audioCtx, masterGain: gainNode } = ensureContext()
    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }
    } catch {
      throw new Error(PLAYBACK_BLOCKED_ERROR)
    }

    if (audioCtx.state !== 'running') {
      throw new Error(PLAYBACK_BLOCKED_ERROR)
    }

    stopBrownNoise()
    gainNode.gain.setTargetAtTime(safeVol, audioCtx.currentTime, 0.05)

    const buffer = createBrownNoiseBuffer(audioCtx)
    const source = audioCtx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const lowpass = audioCtx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(360, audioCtx.currentTime)
    lowpass.Q.setValueAtTime(0.7, audioCtx.currentTime)

    const channelGain = audioCtx.createGain()
    channelGain.gain.setValueAtTime(0.85, audioCtx.currentTime)

    source.connect(lowpass)
    lowpass.connect(channelGain)
    channelGain.connect(gainNode)
    source.start()

    activeSources.push(source)
    activeNodes.push(lowpass, channelGain)
  }

  const setVolume = (volume: number) => {
    const safeVol = clampAudioVolume(volume)
    lofiPlayer.setVolume(safeVol)
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(safeVol, ctx.currentTime, 0.04)
    }
  }

  const dispose = () => {
    stop()
    lofiPlayer.dispose()
    if (ctx) {
      const currentCtx = ctx
      ctx = null
      masterGain = null
      void currentCtx.close().catch(() => {})
    }
  }

  return {
    unlock,
    start,
    stop,
    setVolume,
    dispose,
  }
}
