import { motion } from 'framer-motion'
import { glyphName, SYMBOLS, type CodePuzzle, type Glyph } from '../data/puzzles'
import { AnswerForm } from './puzzle/AnswerForm'
import { PuzzleShell } from './puzzle/PuzzleShell'
import { GlyphIcon } from './ui/GlyphText'

interface Props {
  puzzle: CodePuzzle
  hintsAfter: number
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

/** Version lisible par un lecteur d'écran : « ★ + ★ = 8 » → « Étoile plus Étoile égale 8 ». */
function speak(eq: string): string {
  return eq
    .replace(/[★●▲◆]/g, (g) => glyphName(g as Glyph))
    .replace(/\+/g, 'plus')
    .replace(/−/g, 'moins')
    .replace(/×/g, 'fois')
    .replace(/=/g, 'égale')
}

/**
 * Épreuve 01 — Le code secret.
 * Lutin : valeurs données, on additionne. Agent : valeurs à déduire d'équations.
 * Légende : chaque symbole est un chiffre, à trouver par un système d'équations.
 */
export function PuzzleOne({ puzzle, ...props }: Props) {
  return (
    <PuzzleShell
      puzzle={puzzle}
      {...props}
      continueLabel="Épreuve suivante"
      riddle={(status) => (
        <div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {puzzle.combination.map((g, i) => (
              <motion.div
                key={`${g}-${i}`}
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
                  <GlyphIcon glyph={g} />
                </span>
                <span className="sr-only">{glyphName(g)}</span>
                {status === 'success' && (
                  <motion.span
                    className="absolute bottom-1.5 font-mono text-xs text-gold-light"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    {puzzle.values[g]}
                  </motion.span>
                )}
              </motion.div>
            ))}
          </div>

          {puzzle.showValues ? (
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-gold/10 pt-5 text-sm">
              {SYMBOLS.map((s) => (
                <div key={s.name} className="flex items-baseline justify-between gap-2">
                  <dt className="text-paper/75">
                    <span className="mr-2 text-gold" aria-hidden="true">
                      <GlyphIcon glyph={s.glyph} />
                    </span>
                    {s.name === 'Étoile' ? 'Une étoile' : `Un ${s.name.toLowerCase()}`} vaut
                  </dt>
                  <dd className="font-mono text-gold-light">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="mt-5 border-t border-gold/10 pt-5">
              <p className="mb-3 text-center font-mono text-[0.58rem] tracking-[0.28em] text-mist">ÉQUATIONS INTERCEPTÉES</p>
              <ul className="space-y-2">
                {puzzle.equations.map((eq, i) => (
                  <motion.li
                    key={eq}
                    className="border border-gold/10 bg-ink/40 px-3 py-2 text-center font-mono text-[0.95rem] text-gold-light sm:text-lg"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.15, duration: 0.5 }}
                  >
                    <span aria-hidden="true" className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                      {eq.split(' ').map((tok, j) =>
                        /^[★●▲◆]$/.test(tok) ? <GlyphIcon key={j} glyph={tok as Glyph} /> : <span key={j}>{tok}</span>,
                      )}
                    </span>
                    <span className="sr-only">{speak(eq)}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    >
      {(api) => <AnswerForm {...api} label={puzzle.inputLabel} placeholder="CODE" inputMode="numeric" maxLength={4} />}
    </PuzzleShell>
  )
}
