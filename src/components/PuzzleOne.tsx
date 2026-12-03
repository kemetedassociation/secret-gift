import { motion } from 'framer-motion'
import { puzzles, SYMBOLS } from '../data/puzzles'
import { AnswerForm } from './puzzle/AnswerForm'
import { PuzzleShell } from './puzzle/PuzzleShell'

interface Props {
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

const puzzle = puzzles.code

/** Épreuve 01 — Le code secret : additionner la valeur des quatre symboles. */
export function PuzzleOne(props: Props) {
  return (
    <PuzzleShell
      puzzle={puzzle}
      {...props}
      continueLabel="Épreuve suivante"
      riddle={(status) => (
        <div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {SYMBOLS.map((s, i) => (
              <motion.div
                key={s.name}
                className={`relative flex aspect-square flex-col items-center justify-center border transition-colors duration-700 ${
                  status === 'success' ? 'border-gold/70 bg-gold/10' : 'border-gold/15 bg-ink/50'
                }`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.12, duration: 0.6 }}
              >
                <span
                  className={`text-3xl transition-all duration-700 sm:text-4xl ${status === 'success' ? 'text-gold-light drop-shadow-[0_0_10px_rgba(241,221,170,0.7)]' : 'text-gold'}`}
                  aria-hidden="true"
                >
                  {s.glyph}
                </span>
                <span className="sr-only">{s.name}</span>
                {status === 'success' && (
                  <motion.span
                    className="absolute bottom-1.5 font-mono text-xs text-gold-light"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    {s.value}
                  </motion.span>
                )}
              </motion.div>
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-gold/10 pt-5 text-sm">
            {SYMBOLS.map((s) => (
              <div key={s.name} className="flex items-baseline justify-between gap-2">
                <dt className="text-paper/75">
                  <span className="mr-2 text-gold" aria-hidden="true">
                    {s.glyph}
                  </span>
                  {s.name === 'Étoile' ? 'Une étoile' : `Un ${s.name.toLowerCase()}`} vaut
                </dt>
                <dd className="font-mono text-gold-light">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    >
      {(api) => (
        <AnswerForm {...api} label="Somme des quatre symboles" placeholder="CODE" inputMode="numeric" maxLength={4} />
      )}
    </PuzzleShell>
  )
}
