import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { useAudio } from '../hooks/useAudio'

interface Props {
  onReady: () => void
}

/**
 * Chargement initial (le temps que les polices arrivent), puis choix du son.
 * Ce clic sert aussi de geste utilisateur pour autoriser l'audio sur mobile.
 */
export function Loader({ onReady }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [percent, setPercent] = useState(0)
  const { setEnabled, supported } = useAudio()
  const reduce = useReducedMotion()

  useEffect(() => {
    const minDelay = new Promise((r) => setTimeout(r, reduce ? 200 : 1600))
    const fonts = document.fonts?.ready ?? Promise.resolve()
    const timeout = new Promise((r) => setTimeout(r, 4000))
    let cancelled = false
    void Promise.all([minDelay, Promise.race([fonts, timeout])]).then(() => {
      if (!cancelled) setLoaded(true)
    })
    const start = performance.now()
    const id = window.setInterval(() => {
      const p = Math.min(99, Math.round(100 * (1 - Math.exp(-(performance.now() - start) / 600))))
      setPercent(p)
    }, 50)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [reduce])

  const choose = (sound: boolean) => {
    if (supported) setEnabled(sound)
    onReady()
  }

  return (
    <motion.div
      className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 text-center"
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
    >
      {!loaded ? (
        <div role="status" aria-live="polite" className="flex flex-col items-center gap-6">
          <div className="relative h-16 w-16">
            <motion.span
              className="absolute inset-0 rounded-full border border-gold/15 border-t-gold"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
            />
            <span className="absolute inset-[38%] rotate-45 bg-gold/80" />
          </div>
          <p className="font-mono text-[0.65rem] tracking-[0.4em] text-mist">
            DÉCHIFFREMENT <span className="text-gold-light tabular-nums">{String(percent).padStart(2, '0')}%</span>
          </p>
        </div>
      ) : (
        <motion.div
          className="flex max-w-sm flex-col items-center gap-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">Connexion établie</p>
          <p className="font-serif text-2xl leading-snug text-paper/90 italic sm:text-3xl">
            Pour une immersion complète,
            <br />
            activez le son.
          </p>
          <p className="text-sm text-mist">Casque ou écouteurs recommandés. Le volume reste discret.</p>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <button
              type="button"
              autoFocus
              onClick={() => choose(true)}
              className="flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-[2px] border border-gold/80 bg-gold/10 px-5 font-mono text-[0.72rem] tracking-[0.24em] text-gold-light transition hover:bg-gold/20 hover:shadow-[0_0_30px_-8px_rgba(214,181,116,0.7)]"
            >
              <Volume2 size={16} strokeWidth={1.5} /> AVEC LE SON
            </button>
            <button
              type="button"
              onClick={() => choose(false)}
              className="flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-[2px] border border-gold/20 px-5 font-mono text-[0.72rem] tracking-[0.24em] text-mist transition hover:border-gold/50 hover:text-gold-light"
            >
              <VolumeX size={16} strokeWidth={1.5} /> SANS LE SON
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
