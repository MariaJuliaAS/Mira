import {
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import type {
  AmbientAudioMode,
  SessionAmbientAudioController,
} from '../audio/types'

interface SessionAudioControlsProps {
  audio: SessionAmbientAudioController
  autoplayOnSelect?: boolean
}

const AUDIO_OPTIONS: readonly {
  id: AmbientAudioMode
  label: string
  Icon: typeof VolumeX
}[] = [
  { id: 'none', label: 'Sem som', Icon: VolumeX },
  { id: 'lofi', label: 'Lo-fi', Icon: Music },
  { id: 'brown_noise', label: 'Ruído marrom', Icon: Waves },
]

export function SessionAudioControls({
  audio,
  autoplayOnSelect = true,
}: SessionAudioControlsProps) {
  const volumePercent = Math.round(audio.volume * 100)
  const isAudioSelected = audio.mode !== 'none'

  return (
    <div className="flex flex-col items-end gap-1.5 bg-transparent">
      <div
        role="group"
        aria-label="Áudio ambiente da sessão"
        className="flex flex-wrap items-center justify-end gap-4"
      >
        <div className="flex items-center gap-3.5">
          {AUDIO_OPTIONS.map(({ id, label, Icon }) => {
            const isSelected = audio.mode === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  audio.selectMode(id, { autoplay: autoplayOnSelect })
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 bg-transparent py-1 text-xs transition-colors ${
                  isSelected
                    ? 'font-semibold text-foreground'
                    : 'font-medium text-ink-subtle hover:text-ink-muted'
                }`}
              >
                <Icon className="size-3.5" />
                <span>{label}</span>
                {isSelected && id !== 'none' && (
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${
                      audio.status === 'playing'
                        ? 'bg-butter-600'
                        : 'bg-ink-subtle'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>

        {isAudioSelected && (
          <div className="flex items-center gap-2">
            {autoplayOnSelect && (
              <button
                type="button"
                onClick={audio.togglePlayPause}
                aria-label={
                  audio.isPlaying ? 'Pausar áudio' : 'Retomar áudio'
                }
                className="inline-flex cursor-pointer items-center justify-center bg-transparent p-1 text-ink-muted transition-colors hover:text-foreground"
              >
                {audio.isPlaying ? (
                  <Pause className="size-3.5" />
                ) : (
                  <Play className="size-3.5 fill-current" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={audio.toggleMute}
              aria-label={audio.isMuted ? 'Ativar som' : 'Silenciar som'}
              className="inline-flex cursor-pointer items-center justify-center bg-transparent p-1 text-ink-muted transition-colors hover:text-foreground"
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
              className="h-1 w-20 cursor-pointer accent-ink"
            />

            {audio.status === 'armed' && (
              <span className="text-[11px] font-medium text-ink-subtle">
                toca ao iniciar
              </span>
            )}
            {audio.status === 'paused' && (
              <span className="text-[11px] font-medium text-ink-subtle">
                pausado
              </span>
            )}
          </div>
        )}
      </div>

      {audio.status === 'error' && audio.error && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-end gap-2.5 text-[11px] text-danger"
        >
          <span>{audio.error}</span>
          <button
            type="button"
            onClick={audio.retry}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold underline underline-offset-2"
          >
            <RotateCcw className="size-3" />
            Tentar novamente
          </button>
          <button
            type="button"
            onClick={() => audio.selectMode('none')}
            className="cursor-pointer font-medium text-ink-muted underline underline-offset-2 hover:text-foreground"
          >
            Seguir sem som
          </button>
        </div>
      )}
    </div>
  )
}
