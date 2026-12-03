import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { chest } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { haptic } from '../utils/soundManager'
import { GoldBurst } from './GoldBurst'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  onReveal: () => void
  /** Prévient l'application pour intensifier les particules. */
  onOpened: () => void
}

type Phase = 'appear' | 'suspense' | 'open' | 'congrats'

const ease = [0.22, 1, 0.36, 1] as const

/** Le coffre noir et or apparaît, hésite… puis s'ouvre dans un flot de lumière. */
export function TreasureChest({ onReveal, onOpened }: Props) {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(reduce ? 'congrats' : 'appear')
  const [burst, setBurst] = useState(0)
  const { play } = useAudio()

  useEffect(() => {
    if (reduce) {
      onOpened()
      return
    }
    const timers = [
      window.setTimeout(() => setPhase('suspense'), 1300),
      window.setTimeout(() => {
        setPhase('open')
        play('chest')
        haptic([20, 60, 120])
        onOpened()
      }, 3600),
      window.setTimeout(() => setBurst(1), 4300),
      window.setTimeout(() => setPhase('congrats'), 5200),
    ]
    return () => timers.forEach(window.clearTimeout)
  }, [reduce, play, onOpened])

  const isOpen = phase === 'open' || phase === 'congrats'

  return (
    <Scene label="Ouverture du coffre">
      <GoldBurst trigger={burst} originY={0.42} />

      <div className="relative flex h-[19rem] w-full items-end justify-center sm:h-[22rem]" aria-hidden="true">
        {/* Rayons de lumière */}
        <motion.div
          className="absolute bottom-[7.5rem] left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(241,221,170,0.16) 12deg, transparent 24deg, transparent 45deg, rgba(241,221,170,0.12) 57deg, transparent 70deg, transparent 100deg, rgba(241,221,170,0.16) 112deg, transparent 125deg, transparent 160deg, rgba(241,221,170,0.12) 172deg, transparent 185deg, transparent 220deg, rgba(241,221,170,0.16) 232deg, transparent 245deg, transparent 280deg, rgba(241,221,170,0.12) 292deg, transparent 305deg, transparent 360deg)',
            maskImage: 'radial-gradient(circle, black 10%, transparent 65%)',
            WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 65%)',
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={isOpen ? { opacity: 1, scale: 1, rotate: 360 } : { opacity: 0, scale: 0.4 }}
          transition={{
            opacity: { duration: 1.6 },
            scale: { duration: 1.6, ease },
            rotate: { duration: 60, repeat: Infinity, ease: 'linear' },
          }}
        />
        {/* Faisceau qui s'échappe du coffre */}
        <motion.div
          className="absolute bottom-[7rem] left-1/2 h-64 w-44 -translate-x-1/2"
          style={{
            background:
              'linear-gradient(0deg, rgba(249,235,196,0.85) 0%, rgba(241,221,170,0.25) 40%, transparent 100%)',
            clipPath: 'polygon(30% 100%, 70% 100%, 100% 0, 0 0)',
            filter: 'blur(6px)',
          }}
          initial={{ opacity: 0, scaleY: 0 }}
          animate={isOpen ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0 }}
          transition={{ duration: 1.4, ease, delay: 0.3 }}
        />

        {/* Coffre */}
        <motion.div
          className="relative mb-4 w-[15rem] [perspective:700px] [perspective-origin:50%_-120%] sm:w-[17rem]"
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={
            phase === 'suspense'
              ? { opacity: 1, y: 0, scale: 1, x: [0, -1.5, 1.5, -1, 1, 0], rotate: [0, -0.6, 0.6, 0] }
              : { opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 }
          }
          transition={
            phase === 'suspense'
              ? {
                  x: { duration: 0.45, repeat: Infinity, repeatDelay: 0.4 },
                  rotate: { duration: 0.45, repeat: Infinity, repeatDelay: 0.4 },
                }
              : { duration: 1.2, ease }
          }
        >
          {/* Couvercle */}
          <motion.div
            className="relative z-10 h-[4.5rem] origin-bottom rounded-t-[50%_70%] border border-gold/70 bg-[linear-gradient(180deg,#2b2e3a_0%,#12141B_70%,#0b0c11_100%)] shadow-[inset_0_2px_0_rgba(241,221,170,0.25)]"
            style={{ transformStyle: 'preserve-3d' }}
            animate={isOpen ? { rotateX: 100, y: -2 } : { rotateX: 0, y: 0 }}
            transition={{ duration: 1.6, ease: [0.3, 1.25, 0.5, 1] }}
          >
            <span className="absolute inset-y-0 left-[18%] w-3 bg-gradient-to-b from-gold-light via-gold to-gold-deep opacity-90" />
            <span className="absolute inset-y-0 right-[18%] w-3 bg-gradient-to-b from-gold-light via-gold to-gold-deep opacity-90" />
            <span className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-gold-deep via-gold-light to-gold-deep" />
          </motion.div>

          {/* Intérieur lumineux */}
          <motion.div
            className="absolute inset-x-3 top-[4.1rem] z-0 h-6 rounded-[50%] bg-gold-light blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          />

          {/* Corps */}
          <div className="relative z-20 h-[7.5rem] border border-gold/70 bg-[linear-gradient(180deg,#1d2029_0%,#0d0e13_100%)] shadow-[0_40px_60px_-20px_rgba(0,0,0,0.9)]">
            <span className="absolute inset-y-0 left-[18%] w-3 bg-gradient-to-b from-gold via-gold-deep to-gold-deep/70" />
            <span className="absolute inset-y-0 right-[18%] w-3 bg-gradient-to-b from-gold via-gold-deep to-gold-deep/70" />
            <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-gold-deep via-gold-light to-gold-deep" />
            {/* Plaque de serrure */}
            <motion.span
              className="absolute top-1 left-1/2 flex h-12 w-10 -translate-x-1/2 items-center justify-center rounded-b-md border border-gold bg-gradient-to-b from-gold-light via-gold to-gold-deep"
              animate={
                phase === 'suspense'
                  ? {
                      boxShadow: [
                        '0 0 0px rgba(241,221,170,0)',
                        '0 0 24px rgba(241,221,170,0.9)',
                        '0 0 6px rgba(241,221,170,0.4)',
                      ],
                    }
                  : {}
              }
              transition={{ duration: 1.2, repeat: phase === 'suspense' ? Infinity : 0 }}
            >
              <span className="h-4 w-1.5 rounded-full bg-ink" />
            </motion.span>
          </div>
          {/* Reflet au sol */}
          <div className="mx-auto mt-2 h-3 w-4/5 rounded-[50%] bg-gold/20 blur-md" />
        </motion.div>
      </div>

      <div className="mt-4 min-h-[11rem] text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {phase === 'suspense' && (
            <motion.p
              key="suspense"
              className="caret font-mono text-[0.7rem] tracking-[0.35em] text-mist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {chest.suspense.toUpperCase()}
            </motion.p>
          )}
          {phase === 'congrats' && (
            <motion.div key="congrats" className="flex flex-col items-center">
              <motion.h2
                className="text-gold-sheen animate-sheen font-display text-4xl tracking-[0.14em] sm:text-5xl"
                initial={{ opacity: 0, scale: 0.85, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.1, ease }}
              >
                {chest.congrats}
              </motion.h2>
              <motion.p
                className="mt-4 font-serif text-xl text-paper/90 italic sm:text-2xl"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 1 }}
              >
                {chest.discovered}
              </motion.p>
              <motion.div
                className="mt-9"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
              >
                <GoldButton pulse onClick={onReveal} autoFocus>
                  {chest.cta}
                </GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Scene>
  )
}
