import { motion } from 'framer-motion'
import { chest } from '../data/messages'
import type { LockPuzzle } from '../data/puzzles'
import { LockDials } from './puzzle/LockDials'
import { PuzzleShell } from './puzzle/PuzzleShell'

interface Props {
  puzzle: LockPuzzle
  hintsAfter: number
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

/**
 * Épreuve 03 — Le dernier verrou : cadenas à quatre chiffres.
 * Lutin : 0008. Agent : 2512. Légende : cadenas logique façon Mastermind (7391).
 */
export function PuzzleThree({ puzzle, ...props }: Props) {
  return (
    <PuzzleShell
      puzzle={puzzle}
      {...props}
      continueLabel="Ouvrir le coffre"
      successCue="unlock"
      successTitle={chest.granted}
      riddle={(status) => (
        <div>
          <Padlock open={status === 'success'} error={status === 'error'} />
          {puzzle.clues.length > 0 && (
            <div className="mt-6 border-t border-gold/10 pt-5">
              <p className="mb-3 text-center font-mono text-[0.58rem] tracking-[0.28em] text-mist">ESSAIS CONSIGNÉS</p>
              <ul className="space-y-2">
                {puzzle.clues.map((clue, i) => (
                  <motion.li
                    key={clue.code}
                    className="flex items-center gap-4 border border-gold/10 bg-ink/40 px-3 py-2.5"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.12, duration: 0.5 }}
                  >
                    <span className="flex shrink-0 gap-1" aria-label={`Essai ${clue.code.split('').join(' ')}`}>
                      {clue.code.split('').map((d, j) => (
                        <span
                          key={j}
                          aria-hidden="true"
                          className="flex h-8 w-6 items-center justify-center rounded-[2px] border border-gold/20 bg-ink font-mono text-base text-gold-light sm:w-7"
                        >
                          {d}
                        </span>
                      ))}
                    </span>
                    <span className="text-[0.8rem] leading-snug text-paper/80">{clue.text}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    >
      {(api) => <LockDials {...api} />}
    </PuzzleShell>
  )
}

function Padlock({ open, error }: { open: boolean; error: boolean }) {
  const stroke = error ? '#B23A48' : '#D6B574'
  return (
    <div className="relative mx-auto flex h-32 w-32 items-center justify-center" aria-hidden="true">
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          opacity: open ? 1 : 0.35,
          scale: open ? 1.5 : 1,
          background: open
            ? 'radial-gradient(circle, rgba(241,221,170,0.45) 0%, transparent 65%)'
            : 'radial-gradient(circle, rgba(214,181,116,0.18) 0%, transparent 65%)',
        }}
        transition={{ duration: 1.2 }}
      />
      <svg viewBox="0 0 100 110" className="relative h-28 w-28">
        <motion.path
          d="M30 50 V34 a20 20 0 0 1 40 0 V50"
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          animate={{ y: open ? -14 : 0, rotate: open ? -18 : 0 }}
          style={{ originX: '30%', originY: '45%' }}
          transition={{ type: 'spring', stiffness: 220, damping: 14, delay: open ? 0.15 : 0 }}
        />
        <rect x="18" y="48" width="64" height="52" rx="6" fill="url(#lockBody)" stroke={stroke} strokeWidth="1.5" />
        <circle cx="50" cy="70" r="6" fill="#08090D" stroke={stroke} strokeWidth="1.2" />
        <rect x="48" y="72" width="4" height="12" rx="1.5" fill="#08090D" stroke={stroke} strokeWidth="1" />
        <defs>
          <linearGradient id="lockBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2a2d38" />
            <stop offset="50%" stopColor="#12141B" />
            <stop offset="100%" stopColor="#1f222c" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
