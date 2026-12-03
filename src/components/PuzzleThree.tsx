import { motion } from 'framer-motion'
import { chest } from '../data/messages'
import { puzzles } from '../data/puzzles'
import { LockDials } from './puzzle/LockDials'
import { PuzzleShell } from './puzzle/PuzzleShell'

interface Props {
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

const puzzle = puzzles.lock

/** Épreuve 03 — Le dernier verrou : cadenas à quatre chiffres (0008). */
export function PuzzleThree(props: Props) {
  return (
    <PuzzleShell
      puzzle={puzzle}
      {...props}
      continueLabel="Ouvrir le coffre"
      successCue="unlock"
      successTitle={chest.granted}
      riddle={(status) => <Padlock open={status === 'success'} error={status === 'error'} />}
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
