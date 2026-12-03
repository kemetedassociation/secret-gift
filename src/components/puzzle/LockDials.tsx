import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { LOCK_DIGITS } from '../../data/puzzles'
import { useAudio } from '../../hooks/useAudio'
import { GoldButton } from '../ui/GoldButton'
import type { PuzzleApi } from './PuzzleShell'

/**
 * Cadenas à quatre molettes. Au toucher : flèches haut/bas.
 * Au clavier : flèches, ou taper directement un chiffre (le focus passe à la molette suivante).
 */
export function LockDials({ submit, status, clearError }: PuzzleApi) {
  const [digits, setDigits] = useState<number[]>(() => Array(LOCK_DIGITS).fill(0))
  const [direction, setDirection] = useState<number[]>(() => Array(LOCK_DIGITS).fill(1))
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const { play } = useAudio()

  const set = (index: number, value: number, dir: number) => {
    setDigits((d) => d.map((v, i) => (i === index ? ((value % 10) + 10) % 10 : v)))
    setDirection((d) => d.map((v, i) => (i === index ? dir : v)))
    clearError()
    play('tick')
  }

  const onKey = (index: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp') set(index, digits[index] + 1, 1)
    else if (e.key === 'ArrowDown') set(index, digits[index] - 1, -1)
    else if (e.key === 'ArrowRight') refs.current[index + 1]?.focus()
    else if (e.key === 'ArrowLeft') refs.current[index - 1]?.focus()
    else if (e.key === 'Enter') submit(digits.join(''))
    else if (/^\d$/.test(e.key)) {
      set(index, Number(e.key), 1)
      refs.current[index + 1]?.focus()
    } else return
    e.preventDefault()
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className={`flex gap-2 rounded-[3px] border p-2.5 transition-colors sm:gap-3 sm:p-3 ${
          status === 'error' ? 'border-crimson-light/70' : 'border-gold/25'
        } bg-gradient-to-b from-ink-3 to-ink`}
        role="group"
        aria-label="Combinaison à quatre chiffres"
      >
        {digits.map((d, i) => (
          <div key={i} className="flex flex-col items-center">
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Chiffre ${i + 1} : augmenter`}
              onClick={() => set(i, d + 1, 1)}
              className="flex h-11 w-14 items-center justify-center text-gold/70 transition-colors hover:text-gold-light active:text-gold-light sm:w-16"
            >
              <ChevronUp size={20} strokeWidth={1.5} />
            </button>
            <div
              ref={(el) => {
                refs.current[i] = el
              }}
              role="spinbutton"
              tabIndex={0}
              aria-label={`Chiffre ${i + 1}`}
              aria-valuemin={0}
              aria-valuemax={9}
              aria-valuenow={d}
              onKeyDown={onKey(i)}
              className="relative flex h-[4.5rem] w-14 items-center justify-center overflow-hidden rounded-[2px] border border-gold/20 bg-[linear-gradient(180deg,#05060a_0%,#1b1e28_50%,#05060a_100%)] font-mono text-4xl text-gold-light shadow-[inset_0_6px_12px_rgba(0,0,0,0.8),inset_0_-6px_12px_rgba(0,0,0,0.8)] outline-none focus-visible:border-gold sm:h-20 sm:w-16"
            >
              <AnimatePresence initial={false} custom={direction[i]} mode="popLayout">
                <motion.span
                  key={d}
                  custom={direction[i]}
                  variants={{
                    enter: (dir: number) => ({ y: dir > 0 ? 36 : -36, opacity: 0 }),
                    center: { y: 0, opacity: 1 },
                    exit: (dir: number) => ({ y: dir > 0 ? -36 : 36, opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                  className="absolute"
                >
                  {d}
                </motion.span>
              </AnimatePresence>
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gold/10" aria-hidden="true" />
            </div>
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Chiffre ${i + 1} : diminuer`}
              onClick={() => set(i, d - 1, -1)}
              className="flex h-11 w-14 items-center justify-center text-gold/70 transition-colors hover:text-gold-light active:text-gold-light sm:w-16"
            >
              <ChevronDown size={20} strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
      <GoldButton onClick={() => submit(digits.join(''))} sound={false}>
        Déverrouiller
      </GoldButton>
    </div>
  )
}
