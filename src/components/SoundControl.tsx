import { Volume2, VolumeX } from 'lucide-react'
import { useAudio } from '../hooks/useAudio'

/** Activer / couper le son à tout moment. */
export function SoundControl() {
  const { enabled, toggle, supported } = useAudio()
  if (!supported) return null

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Couper le son' : 'Activer le son'}
      className="group flex h-11 items-center gap-2.5 rounded-full border border-gold/20 bg-ink/60 px-4 text-gold/80 backdrop-blur transition-colors hover:border-gold/60 hover:text-gold-light"
    >
      {enabled ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-current ${enabled ? 'signal-bar' : ''}`}
            style={{ height: enabled ? '100%' : '25%', animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
      <span className="hidden font-mono text-[0.62rem] tracking-[0.25em] sm:inline">{enabled ? 'SON' : 'MUET'}</span>
    </button>
  )
}
