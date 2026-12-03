import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { transmission } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { useTypewriter } from '../hooks/useTypewriter'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  onAccept: () => void
}

const LINES = [...transmission.header, ...transmission.message]
const HEADER_COUNT = transmission.header.length

/** Terminal sécurisé : en-tête du dossier puis message tapé à la machine. */
export function TransmissionScreen({ onAccept }: Props) {
  const { play } = useAudio()
  const { visible, done, activeLine, skip } = useTypewriter(LINES, {
    speed: 20,
    linePause: 380,
    startDelay: 900,
    onChar: () => play('type'),
  })

  return (
    <Scene label="Message confidentiel">
      <motion.div
        className="panel corner-frame w-full max-w-xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center justify-between border-b border-gold/10 px-5 py-3 font-mono text-[0.58rem] tracking-[0.25em] text-mist">
          <span className="flex items-center gap-2">
            <Lock size={11} strokeWidth={1.75} className="text-gold" />
            CANAL CHIFFRÉ
          </span>
          <span className="flex items-center gap-2">
            <span className="animate-breathe h-1.5 w-1.5 rounded-full bg-crimson-light" />
            EN DIRECT
          </span>
        </div>

        <div
          className="relative min-h-[26rem] px-5 py-6 sm:px-8 sm:py-8"
          onClick={() => !done && skip()}
          aria-live="off"
        >
          {/* Texte complet pour les lecteurs d'écran, sans attendre l'animation. */}
          <div className="sr-only">{LINES.filter(Boolean).join(' ')}</div>

          <div aria-hidden="true">
            <div className="mb-6 space-y-1 font-mono text-[0.7rem] tracking-[0.18em] sm:text-xs">
              {visible.slice(0, HEADER_COUNT).map((line, i) => (
                <p
                  key={i}
                  className={`min-h-[1.25em] ${i < 2 ? 'text-gold-light' : 'text-paper/70'} ${!done && activeLine === i ? 'caret' : ''}`}
                >
                  {line.startsWith('NIVEAU') ? <Level text={line} /> : line}
                </p>
              ))}
            </div>
            <div className="hairline mb-6 opacity-60" />
            <div className="space-y-3 text-[0.98rem] leading-relaxed text-paper/90 sm:text-[1.05rem]">
              {visible.slice(HEADER_COUNT).map((line, i) => {
                const index = i + HEADER_COUNT
                if (!line) return null
                const last = index === LINES.length - 1
                return (
                  <p
                    key={index}
                    className={`${last ? 'font-serif text-xl text-gold-light italic' : ''} ${i === 0 ? 'font-serif text-xl italic' : ''} ${!done && activeLine === index ? 'caret' : ''}`}
                  >
                    {line}
                  </p>
                )
              })}
            </div>
          </div>

          {!done && (
            <button
              type="button"
              onClick={skip}
              className="absolute right-3 bottom-3 px-3 py-2 font-mono text-[0.58rem] tracking-[0.25em] text-mist/70 hover:text-gold-light"
            >
              TOUT AFFICHER
            </button>
          )}
        </div>
      </motion.div>

      <div className="mt-8 h-14">
        {done && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <GoldButton pulse onClick={onAccept} autoFocus>
              {transmission.cta}
            </GoldButton>
          </motion.div>
        )}
      </div>
    </Scene>
  )
}

/** Met en valeur le niveau de confidentialité (petit indicateur rouge). */
function Level({ text }: { text: string }) {
  const [label, value] = text.split(/\s:\s/)
  return (
    <>
      {label}
      {value !== undefined && ' : '}
      {value && <span className="rounded-[2px] bg-crimson/60 px-1.5 py-0.5 text-paper">{value}</span>}
    </>
  )
}
