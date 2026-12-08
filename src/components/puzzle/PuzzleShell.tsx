import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Lightbulb, LockOpen, RotateCcw, ShieldAlert } from 'lucide-react'
import type { Puzzle } from '../../data/puzzles'
import { useAudio } from '../../hooks/useAudio'
import { haptic } from '../../utils/soundManager'
import { GoldBurst } from '../GoldBurst'
import { ProgressBar } from '../ProgressBar'
import { GoldButton } from '../ui/GoldButton'
import { Scene } from '../ui/Scene'
import { GlyphText } from '../ui/GlyphText'

export type PuzzleStatus = 'idle' | 'error' | 'success'

export interface PuzzleApi {
  submit: (value: string) => boolean
  status: PuzzleStatus
  /** Efface le statut d'erreur dès que le joueur modifie sa réponse. */
  clearError: () => void
}

interface Props {
  puzzle: Puzzle
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
  continueLabel: string
  /** Contenu de l'énigme (symboles, message, cadenas…). */
  riddle: (status: PuzzleStatus) => ReactNode
  /** Zone de saisie. */
  children: (api: PuzzleApi) => ReactNode
  /** Son joué à la réussite. */
  successCue?: 'success' | 'unlock'
  /** Texte affiché à la réussite (remplace celui de l'énigme). */
  successTitle?: readonly string[]
  /** Nombre d'échecs avant que les indices se débloquent. */
  hintsAfter?: number
}

const ease = [0.22, 1, 0.36, 1] as const

export function PuzzleShell({
  puzzle,
  progress,
  alreadySolved,
  onSolved,
  onContinue,
  continueLabel,
  riddle,
  children,
  successCue = 'success',
  successTitle = ['ÉPREUVE VALIDÉE', 'ACCÈS AUTORISÉ'],
  hintsAfter = 0,
}: Props) {
  const [status, setStatus] = useState<PuzzleStatus>(alreadySolved ? 'success' : 'idle')
  const [attempts, setAttempts] = useState(0)
  // Échecs cumulés : « Recommencer l'épreuve » ne reverrouille pas les indices.
  const [failures, setFailures] = useState(0)
  const [hintsShown, setHintsShown] = useState(0)
  const [resetKey, setResetKey] = useState(0)
  const [burst, setBurst] = useState(0)
  const shake = useAnimationControls()
  const continueRef = useRef<HTMLButtonElement>(null)
  const { play } = useAudio()

  const submit = useCallback(
    (value: string) => {
      if (status === 'success') return true
      if (!value.trim()) return false
      if (puzzle.check(value)) {
        setStatus('success')
        play(successCue)
        haptic([30, 40, 60])
        setBurst((b) => b + 1)
        onSolved()
        return true
      }
      setStatus('error')
      setAttempts((a) => a + 1)
      setFailures((f) => f + 1)
      play('error')
      haptic(120)
      void shake.start({ x: [0, -10, 9, -7, 5, -3, 0], transition: { duration: 0.5 } })
      return false
    },
    [status, puzzle, play, successCue, onSolved, shake],
  )

  const clearError = useCallback(() => setStatus((s) => (s === 'error' ? 'idle' : s)), [])

  const showHint = () => {
    setHintsShown((n) => Math.min(n + 1, puzzle.hints.length))
    play('tick')
  }

  const restart = () => {
    setStatus('idle')
    setAttempts(0)
    setHintsShown(0)
    setResetKey((k) => k + 1)
  }

  useEffect(() => {
    if (status === 'success') {
      const id = window.setTimeout(() => continueRef.current?.focus({ preventScroll: true }), 1400)
      return () => window.clearTimeout(id)
    }
  }, [status])

  const solved = status === 'success'
  const hintsLeft = puzzle.hints.length - hintsShown
  const hintsLocked = failures < hintsAfter
  const suggestHint = !hintsLocked && failures >= Math.max(2, hintsAfter) && hintsLeft > 0

  return (
    <Scene label={`Épreuve ${puzzle.number} : ${puzzle.title.toLowerCase()}`}>
      <GoldBurst trigger={burst} originY={0.4} />
      <ProgressBar value={progress} className="mb-8" />

      <motion.div
        className="w-full max-w-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease }}
      >
        <motion.div className="panel corner-frame w-full p-6 sm:p-9" animate={shake}>
          <header className="text-center">
            <p className="eyebrow">
              Épreuve {puzzle.number} · {puzzle.mission}
            </p>
            <h2 className="mt-3 font-display text-[1.6rem] tracking-[0.12em] text-paper sm:text-3xl">{puzzle.title}</h2>
            <div className="hairline mx-auto mt-5 w-40" />
            <p className="mx-auto mt-5 max-w-md font-serif text-lg leading-snug text-paper/80 italic">
              {`«\u00a0${puzzle.intro}\u00a0»`}
            </p>
          </header>

          <div className="mt-7">{riddle(status)}</div>

          <AnimatePresence mode="wait" initial={false}>
            {!solved ? (
              <motion.div key="play" exit={{ opacity: 0, height: 0, transition: { duration: 0.5 } }}>
                <p className="mt-7 text-center text-[0.95rem] text-paper/90">
                  <GlyphText text={puzzle.question} />
                </p>

                <div className="mt-5" key={resetKey}>
                  {children({ submit, status, clearError })}
                </div>

                <div aria-live="assertive" className="min-h-[3.25rem] pt-3 text-center">
                  <AnimatePresence>
                    {status === 'error' && (
                      <motion.p
                        key={attempts}
                        className="flex items-center justify-center gap-2 font-mono text-[0.7rem] tracking-[0.12em] text-crimson-light"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <ShieldAlert size={14} strokeWidth={1.6} /> {puzzle.error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <ul aria-live="polite" className="space-y-2">
                  {puzzle.hints.slice(0, hintsShown).map((hint, i) => (
                    <motion.li
                      key={hint}
                      className="flex gap-3 border-l border-gold/50 bg-gold/[0.04] px-4 py-2.5 text-sm text-paper/85"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <span className="font-mono text-[0.62rem] tracking-[0.2em] text-gold">INDICE {i + 1}</span>
                      <span>
                        <GlyphText text={hint} />
                      </span>
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <GoldButton
                    variant="ghost"
                    onClick={showHint}
                    disabled={hintsLeft === 0 || hintsLocked}
                    icon={<Lightbulb size={14} strokeWidth={1.6} />}
                    className={suggestHint ? 'animate-pulse-ring' : ''}
                    sound={false}
                  >
                    {hintsLocked
                      ? `Indice dans ${hintsAfter - failures} essai${hintsAfter - failures > 1 ? 's' : ''}`
                      : hintsLeft === 0
                        ? 'Plus d’indice'
                        : `Indice (${hintsLeft})`}
                  </GoldButton>
                  {(attempts > 0 || hintsShown > 0) && (
                    <GoldButton variant="subtle" onClick={restart} icon={<RotateCcw size={13} strokeWidth={1.6} />}>
                      Recommencer l’épreuve
                    </GoldButton>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                className="mt-8 flex flex-col items-center text-center"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: [0.96, 1.02, 1] }}
                transition={{ duration: 0.8, ease }}
                role="status"
              >
                <motion.span
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-gold text-gold-light shadow-[0_0_40px_-6px_rgba(214,181,116,0.7)]"
                  initial={{ rotate: -30, scale: 0.6 }}
                  animate={{ rotate: 0, scale: 1, x: [0, -2, 2, -1, 0] }}
                  transition={{ duration: 0.7, ease }}
                >
                  <LockOpen size={24} strokeWidth={1.4} />
                </motion.span>
                <p className="mt-5 font-display text-xl tracking-[0.2em] text-gold-light">{successTitle[0]}</p>
                {successTitle[1] && (
                  <p className="mt-1 font-mono text-[0.7rem] tracking-[0.35em] text-mist">{successTitle[1]}</p>
                )}
                <p className="mt-5 max-w-sm font-serif text-lg text-paper/85 italic">{puzzle.success}</p>
                <GoldButton ref={continueRef} pulse className="mt-8" onClick={onContinue}>
                  {continueLabel}
                </GoldButton>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </Scene>
  )
}
