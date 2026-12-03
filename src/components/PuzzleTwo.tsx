import { motion } from 'framer-motion'
import { HIDDEN_MESSAGE, puzzles } from '../data/puzzles'
import { AnswerForm } from './puzzle/AnswerForm'
import { PuzzleShell } from './puzzle/PuzzleShell'

interface Props {
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

const puzzle = puzzles.invisible

/** Épreuve 02 — Le message invisible : un acrostiche dont les initiales forment NOEL. */
export function PuzzleTwo(props: Props) {
  return (
    <PuzzleShell
      puzzle={puzzle}
      {...props}
      continueLabel="Dernière épreuve"
      riddle={(status) => {
        const solved = status === 'success'
        return (
          <figure className="relative border border-gold/15 bg-ink/50 px-5 py-6 sm:px-7">
            <figcaption className="mb-4 flex items-center justify-between font-mono text-[0.58rem] tracking-[0.28em] text-mist">
              <span>MESSAGE INTERCEPTÉ</span>
              <span className="text-crimson-light/90">{solved ? 'DÉCHIFFRÉ' : 'CHIFFRÉ'}</span>
            </figcaption>
            <blockquote className="space-y-2 font-serif text-[1.15rem] leading-snug text-paper/90 italic sm:text-xl">
              {HIDDEN_MESSAGE.map((line, i) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.25, duration: 0.8 }}
                >
                  <motion.span
                    className="inline-block not-italic"
                    animate={
                      solved
                        ? { color: '#F1DDAA', scale: 1.35, textShadow: '0 0 14px rgba(241,221,170,0.8)' }
                        : { color: 'rgba(244,241,234,0.9)', scale: 1, textShadow: '0 0 0 rgba(0,0,0,0)' }
                    }
                    transition={{ delay: solved ? i * 0.18 : 0, duration: 0.6 }}
                    style={{ transformOrigin: 'left bottom', marginRight: solved ? '0.12em' : 0 }}
                  >
                    {line[0]}
                  </motion.span>
                  <span className={solved ? 'opacity-50 transition-opacity duration-1000' : ''}>{line.slice(1)}</span>
                </motion.p>
              ))}
            </blockquote>
            {solved && (
              <motion.p
                className="mt-5 text-center font-display text-2xl tracking-[0.6em] text-gold-light"
                initial={{ opacity: 0, letterSpacing: '1.2em' }}
                animate={{ opacity: 1, letterSpacing: '0.6em' }}
                transition={{ delay: 0.8, duration: 1.2 }}
              >
                NOËL
              </motion.p>
            )}
          </figure>
        )
      }}
    >
      {(api) => <AnswerForm {...api} label="Mot secret" placeholder="MOT SECRET" maxLength={10} />}
    </PuzzleShell>
  )
}
