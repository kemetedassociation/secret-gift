import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Shuffle } from 'lucide-react'
import { future } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  onNext: () => void
}

const ease = [0.22, 1, 0.36, 1] as const

function randomIndex(exclude = -1): number {
  const n = future.predictions.length
  let i = Math.floor(Math.random() * n)
  if (i === exclude) i = (i + 1) % n
  return i
}

/** Bonus : une enveloppe scellée contenant une prédiction (humoristique) pour 2027. */
export function FutureMessage({ onNext }: Props) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(() => randomIndex())
  const { play } = useAudio()

  const openEnvelope = () => {
    setOpen(true)
    play('reveal')
  }

  return (
    <Scene label="Le message du futur">
      <p className="eyebrow mb-3 text-center">{future.eyebrow}</p>
      <h2 className="mb-10 text-center font-display text-2xl tracking-[0.12em] text-paper sm:text-3xl">
        {future.title}
      </h2>

      <div className="relative w-full max-w-sm [perspective:1000px]">
        {/* Lettre */}
        <motion.div
          className="relative z-10 mx-4 rounded-sm bg-paper px-6 py-7 text-ink shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)]"
          initial={false}
          animate={open ? { y: 0, opacity: 1 } : { y: 90, opacity: 0 }}
          transition={{ duration: 1, ease, delay: open ? 0.6 : 0 }}
          aria-hidden={!open}
        >
          <p className="font-mono text-[0.55rem] tracking-[0.3em] text-crimson">PRÉDICTION · 2027</p>
          <div aria-live="polite" className="mt-3 min-h-[7.5rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={index}
                className="font-serif text-[1.12rem] leading-snug italic"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
              >
                « {future.predictions[index]} »
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mt-4 text-right font-serif text-sm text-ink/60 italic">— Le bureau des prédictions</p>
        </motion.div>

        {/* Enveloppe */}
        <div className="relative z-20 -mt-12 h-40 sm:h-44">
          <div className="absolute inset-0 rounded-sm border border-gold/40 bg-[linear-gradient(160deg,#1e212b,#0e1016)]" />
          <div
            className="absolute inset-0 bg-[linear-gradient(200deg,#262a36,#12141B)]"
            style={{ clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)' }}
          />
          <motion.div
            className="absolute inset-x-0 top-0 h-24 origin-top"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background: 'linear-gradient(180deg,#2c303d,#171a22)',
              transformStyle: 'preserve-3d',
            }}
            animate={{ rotateX: open ? 180 : 0, opacity: open ? 0 : 1 }}
            // Le rabat s'efface une fois à la verticale pour ne pas masquer la lettre.
            transition={{ duration: 0.8, ease, opacity: { delay: 0.35, duration: 0.25 } }}
          />
          {!open && (
            <motion.button
              type="button"
              onClick={openEnvelope}
              aria-label={future.open}
              className="absolute top-[4.4rem] left-1/2 z-30 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border border-gold/70 bg-[radial-gradient(circle_at_35%_30%,#a32a38,#5e0f19)] font-display text-lg text-gold-light shadow-[0_6px_16px_rgba(0,0,0,0.6)]"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              exit={{ opacity: 0 }}
            >
              SG
            </motion.button>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3">
        {!open ? (
          <GoldButton pulse onClick={openEnvelope} sound={false}>
            {future.open}
          </GoldButton>
        ) : (
          <motion.div
            className="flex flex-col items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.8 }}
          >
            <GoldButton
              variant="subtle"
              onClick={() => setIndex((i) => randomIndex(i))}
              icon={<Shuffle size={13} strokeWidth={1.6} />}
            >
              {future.another}
            </GoldButton>
            <GoldButton pulse onClick={onNext}>
              {future.next}
            </GoldButton>
          </motion.div>
        )}
      </div>
    </Scene>
  )
}
