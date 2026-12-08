import { motion } from 'framer-motion'
import type { MessagePuzzle } from '../data/puzzles'
import { AnswerForm } from './puzzle/AnswerForm'
import { PuzzleShell } from './puzzle/PuzzleShell'

interface Props {
  puzzle: MessagePuzzle
  hintsAfter: number
  progress: number
  alreadySolved: boolean
  onSolved: () => void
  onContinue: () => void
}

/**
 * Épreuve 02 — Le message invisible.
 * Lutin / Agent : un acrostiche (initiales en évidence pour les enfants).
 * Légende : un message chiffré par décalage, à déchiffrer puis à interpréter.
 */
export function PuzzleTwo({ puzzle, ...props }: Props) {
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
            {puzzle.mode === 'acrostic' ? (
              <Acrostic lines={puzzle.lines} highlight={puzzle.highlight} solved={solved} />
            ) : (
              <Cipher puzzle={puzzle} solved={solved} />
            )}
            {solved && (
              <motion.p
                className="mt-5 text-center font-display text-2xl tracking-[0.6em] text-gold-light"
                initial={{ opacity: 0, letterSpacing: '1.2em' }}
                animate={{ opacity: 1, letterSpacing: '0.6em' }}
                transition={{ delay: 0.8, duration: 1.2 }}
              >
                {puzzle.reveal}
              </motion.p>
            )}
          </figure>
        )
      }}
    >
      {(api) => <AnswerForm {...api} label="Mot secret" placeholder="MOT SECRET" maxLength={12} />}
    </PuzzleShell>
  )
}

function Acrostic({ lines, highlight, solved }: { lines: readonly string[]; highlight: boolean; solved: boolean }) {
  return (
    <blockquote className="space-y-2 font-serif text-[1.15rem] leading-snug text-paper/90 italic sm:text-xl">
      {lines.map((line, i) => (
        <motion.p
          key={line}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 + i * 0.25, duration: 0.8 }}
        >
          <motion.span
            className={`inline-block not-italic ${highlight && !solved ? 'font-display text-[1.4em] leading-none' : ''}`}
            animate={
              solved
                ? { color: '#F1DDAA', scale: 1.35, textShadow: '0 0 14px rgba(241,221,170,0.8)' }
                : highlight
                  ? { color: '#D6B574', scale: 1, textShadow: '0 0 10px rgba(214,181,116,0.6)' }
                  : { color: 'rgba(244,241,234,0.9)', scale: 1, textShadow: '0 0 0 rgba(0,0,0,0)' }
            }
            transition={{ delay: solved ? i * 0.18 : 0, duration: 0.6 }}
            style={{ transformOrigin: 'left bottom', marginRight: solved || highlight ? '0.12em' : 0 }}
          >
            {line[0]}
          </motion.span>
          <span className={solved ? 'opacity-50 transition-opacity duration-1000' : ''}>{line.slice(1)}</span>
        </motion.p>
      ))}
    </blockquote>
  )
}

function Cipher({ puzzle, solved }: { puzzle: MessagePuzzle; solved: boolean }) {
  const shown = solved && puzzle.decoded ? puzzle.decoded : puzzle.lines
  return (
    <div>
      <div className="space-y-2 text-center font-mono text-[0.95rem] tracking-[0.12em] text-paper/90 min-[380px]:text-lg sm:text-xl sm:tracking-[0.22em]" lang="zxx">
        {shown.map((line, i) => (
          <motion.p
            key={`${solved}-${line}`}
            className={solved ? 'text-gold-light/80' : ''}
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.3 + i * 0.25, duration: 0.8 }}
          >
            {line}
          </motion.p>
        ))}
      </div>
      {puzzle.cipherKey && (
        <p className="mt-5 border-t border-gold/10 pt-4 text-center font-mono text-[0.62rem] tracking-[0.22em] text-gold">
          {puzzle.cipherKey}
        </p>
      )}
    </div>
  )
}
