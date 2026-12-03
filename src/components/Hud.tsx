import { DOSSIER_NUMBER } from '../data/messages'
import { SoundControl } from './SoundControl'

/** Barre supérieure discrète : niveau de confidentialité + contrôle du son. */
export function Hud({ showBadge }: { showBadge: boolean }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 bg-gradient-to-b from-ink via-ink/85 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 sm:px-6">
      <div
        className={`flex items-center gap-2.5 font-mono text-[0.6rem] tracking-[0.26em] text-mist transition-opacity duration-1000 ${showBadge ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden={!showBadge}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-breathe absolute inset-0 rounded-full bg-crimson-light/70" />
          <span className="relative m-auto h-1 w-1 rounded-full bg-crimson-light" />
        </span>
        <span>
          <span className="hidden min-[380px]:inline">DOSSIER {DOSSIER_NUMBER} · </span>
          <span className="text-gold/90">CONFIDENTIEL</span>
        </span>
      </div>
      <div className="pointer-events-auto">
        <SoundControl />
      </div>
    </header>
  )
}
