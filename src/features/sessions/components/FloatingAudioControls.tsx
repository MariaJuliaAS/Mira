import {
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import type { AmbientAudioMode } from '../audio/types'
import { useSessionAmbientAudio } from '../hooks/useSessionAmbientAudio'

const FLOATING_OPTIONS: readonly {
  id: AmbientAudioMode
  label: string
  Icon: typeof VolumeX
}[] = [
  { id: 'lofi', label: 'Lo-fi', Icon: Music },
  { id: 'brown_noise', label: 'Ruído marrom', Icon: Waves },
  { id: 'none', label: 'Sem som', Icon: VolumeX },
]

export function FloatingAudioControls() {
  const audio = useSessionAmbientAudio()

  if (audio.mode === 'none' || audio.status === 'armed') {
    return null
  }

  const volumePercent = Math.round(audio.volume * 100)

  return (
    <aside
      aria-label="Controle rápido de áudio ambiente"
      className="fixed right-5 bottom-5 z-40 flex flex-col gap-1.5 rounded-2xl border border-border bg-white/95 px-3.5 py-2.5 shadow-float backdrop-blur-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Modo de áudio"
          className="flex items-center gap-2.5"
        >
          {FLOATING_OPTIONS.map(({ id, label, Icon }) => {
            const isSelected = audio.mode === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => audio.selectMode(id)}
                className={`inline-flex cursor-pointer items-center gap-1 text-xs transition-colors ${
                  isSelected
                    ? 'font-semibold text-foreground'
                    : 'font-medium text-ink-subtle hover:text-ink-muted'
                }`}
              >
                <Icon className="size-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        <div className="h-3.5 w-px bg-line" aria-hidden="true" />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={audio.togglePlayPause}
            aria-label={audio.isPlaying ? 'Pausar áudio' : 'Retomar áudio'}
            className="inline-flex cursor-pointer items-center justify-center p-1 text-ink-muted transition-colors hover:text-foreground"
          >
            {audio.isPlaying ? (
              <Pause className="size-3.5" />
            ) : (
              <Play className="size-3.5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={audio.toggleMute}
            aria-label={audio.isMuted ? 'Ativar som' : 'Silenciar som'}
            className="inline-flex cursor-pointer items-center justify-center p-1 text-ink-muted transition-colors hover:text-foreground"
          >
            {audio.isMuted || volumePercent === 0 ? (
              <VolumeX className="size-3.5" />
            ) : (
              <Volume2 className="size-3.5" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={audio.isMuted ? 0 : volumePercent}
            onChange={(e) => audio.setVolume(Number(e.target.value) / 100)}
            aria-label="Volume do áudio ambiente"
            className="h-1 w-16 cursor-pointer accent-ink"
          />
        </div>
      </div>

      {audio.status === 'error' && audio.error && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 text-[11px] text-danger"
        >
          <span className="truncate">{audio.error}</span>
          <button
            type="button"
            onClick={audio.retry}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold underline underline-offset-2"
          >
            <RotateCcw className="size-3" />
            Tentar
          </button>
        </div>
      )}
    </aside>
  )
}
