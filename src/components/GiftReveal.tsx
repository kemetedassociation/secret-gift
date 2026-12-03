import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Gift } from 'lucide-react'
import { reveal } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { haptic } from '../utils/soundManager'
import { GoldBurst } from './GoldBurst'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  onNext: () => void
}

const ease = [0.22, 1, 0.36, 1] as const

/** La carte premium se retourne, puis le bouton révèle que le cadeau physique attend. */
export function GiftReveal({ onNext }: Props) {
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState(!!reduce)
  const [unwrapped, setUnwrapped] = useState(false)
  const [confetti, setConfetti] = useState(0)
  const nextRef = useRef<HTMLButtonElement>(null)
  const { play } = useAudio()

  useEffect(() => {
    if (flipped) return
    const id = window.setTimeout(() => {
      setFlipped(true)
      play('whoosh')
    }, 1800)
    return () => window.clearTimeout(id)
  }, [flipped, play])

  const unwrap = () => {
    setUnwrapped(true)
    setConfetti((c) => c + 1)
    play('reveal')
    haptic([40, 50, 40, 50, 120])
    window.setTimeout(() => nextRef.current?.focus({ preventScroll: true }), 1600)
  }

  return (
    <Scene label="Révélation du cadeau">
      <GoldBurst trigger={confetti} originY={0.6} confetti />

      <div className="w-full max-w-md [perspective:1200px]">
        <AnimatePresence mode="wait">
          {!flipped ? (
            <motion.button
              type="button"
              key="back"
              onClick={() => setFlipped(true)}
              aria-label="Retourner la carte"
              className="relative mx-auto flex aspect-[3/4] w-full max-w-[17rem] items-center justify-center overflow-hidden rounded-md border border-gold/50 bg-[linear-gradient(145deg,#1b1e28,#0b0c11)] shadow-[0_40px_80px_-30px_rgba(0,0,0,1),0_0_60px_-20px_rgba(214,181,116,0.4)]"
              initial={{ opacity: 0, y: 30, rotateY: 0 }}
              animate={{ opacity: 1, y: [0, -8, 0], rotateY: 0 }}
              exit={{ rotateY: 90, transition: { duration: 0.45, ease: [0.5, 0, 1, 0.5] } }}
              transition={{ opacity: { duration: 1 }, y: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }}
            >
              <div className="absolute inset-3 rounded-sm border border-gold/20" />
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, rgba(214,181,116,0.12) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgba(214,181,116,0.12) 0 1px, transparent 1px 14px)',
                }}
              />
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-gold bg-crimson font-display text-2xl tracking-wider text-gold-light shadow-[0_0_30px_rgba(122,24,35,0.8)]">
                SG
              </span>
            </motion.button>
          ) : (
            <motion.article
              key="front"
              className="panel corner-frame relative overflow-hidden rounded-md px-6 py-9 text-center sm:px-10 sm:py-11"
              initial={{ rotateY: -90, opacity: reduce ? 0 : 1 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0, 0.5, 0.5, 1] }}
            >
              <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
              <motion.p
                className="eyebrow relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
              >
                {reveal.selected}
              </motion.p>
              <motion.h2
                className="text-gold-sheen animate-sheen relative mt-5 font-display text-[2rem] leading-tight tracking-[0.1em] sm:text-4xl"
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ delay: 1.1, duration: 1.2, ease }}
              >
                {reveal.gift}
              </motion.h2>
              <motion.p
                className="relative mx-auto mt-6 max-w-xs font-serif text-lg leading-snug text-paper/85 italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
              >
                « {reveal.quote} »
              </motion.p>
              <motion.div
                className="relative"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.8, duration: 1, ease }}
              >
                <div className="mx-auto my-7 flex items-center justify-center gap-3">
                  <span className="hairline w-12" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  <span className="hairline w-12" />
                </div>
                <p className="font-display text-2xl tracking-[0.14em] text-paper">{reveal.merry}</p>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-mist">{reveal.wish}</p>
              </motion.div>

              <motion.div
                className="relative mt-9 min-h-[7rem]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.6, duration: 0.8 }}
              >
                <AnimatePresence mode="wait">
                  {!unwrapped ? (
                    <motion.div key="cta" exit={{ opacity: 0, scale: 0.95 }}>
                      <GoldButton pulse onClick={unwrap} icon={<Gift size={16} strokeWidth={1.5} />} sound={false}>
                        {reveal.cta}
                      </GoldButton>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="physical"
                      className="flex flex-col items-center"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease }}
                      role="status"
                    >
                      <p className="font-serif text-2xl text-gold-light italic">{reveal.physical}</p>
                      <GoldButton ref={nextRef} variant="ghost" className="mt-6" onClick={onNext}>
                        {reveal.next}
                      </GoldButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </Scene>
  )
}
