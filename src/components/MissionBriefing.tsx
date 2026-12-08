import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Brain, Eye, KeyRound, Star } from 'lucide-react'
import { briefing, DOSSIER_NUMBER } from '../data/messages'
import { DIFFICULTIES, type Difficulty } from '../data/puzzles'
import { useAudio } from '../hooks/useAudio'
import { GoldButton } from './ui/GoldButton'
import { ProgressBar } from './ProgressBar'
import { Scene } from './ui/Scene'

interface Props {
  progress: number
  difficulty: Difficulty | null
  onChoose: (difficulty: Difficulty) => void
  onLaunch: () => void
}

const ICONS = [Eye, Brain, KeyRound]
const ease = [0.22, 1, 0.36, 1] as const

/** Le dossier secret s'ouvre et dévoile le briefing des trois missions. */
export function MissionBriefing({ progress, difficulty, onChoose, onLaunch }: Props) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(!!reduce)
  const { play } = useAudio()

  useEffect(() => {
    if (open) return
    const id = window.setTimeout(() => {
      setOpen(true)
      play('whoosh')
    }, 1500)
    return () => window.clearTimeout(id)
  }, [open, play])

  return (
    <Scene label="Briefing de mission">
      <div className="w-full max-w-xl [perspective:1400px]">
        <AnimatePresence mode="wait">
          {!open ? (
            <motion.button
              type="button"
              key="cover"
              onClick={() => {
                setOpen(true)
                play('whoosh')
              }}
              aria-label="Ouvrir le dossier"
              className="panel relative mx-auto flex aspect-[4/5] w-full max-w-sm origin-top flex-col justify-between overflow-hidden p-7 text-left"
              initial={{ opacity: 0, y: 30, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ rotateX: -95, opacity: 0, transition: { duration: 0.9, ease: [0.6, 0, 0.4, 1] } }}
              transition={{ duration: 1, ease }}
            >
              <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-gold/10 to-transparent" />
              <div className="font-mono text-[0.6rem] tracking-[0.3em] text-mist">DOSSIER N° {DOSSIER_NUMBER}</div>
              <div className="self-center">
                <motion.div
                  className="rotate-[-8deg] border-2 border-crimson-light/80 px-5 py-2 font-display text-2xl tracking-[0.2em] text-crimson-light/90"
                  initial={{ scale: 1.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.35, ease: [0.5, 0, 0.75, 0] }}
                >
                  {briefing.folderLabel}
                </motion.div>
              </div>
              <div className="flex items-end justify-between font-mono text-[0.58rem] tracking-[0.25em] text-mist">
                <span>THE SECRET GIFT</span>
                <span className="text-gold">2026</span>
              </div>
            </motion.button>
          ) : (
            <motion.div
              key="content"
              className="panel corner-frame w-full p-6 sm:p-9"
              initial={{ opacity: 0, rotateX: 25, y: 20 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              transition={{ duration: 1, ease }}
            >
              <p className="eyebrow mb-2">Briefing · Dossier {DOSSIER_NUMBER}</p>
              <h2 className="font-display text-2xl tracking-[0.12em] text-paper sm:text-3xl">ORDRE DE MISSION</h2>
              <div className="hairline my-6" />

              <ol className="space-y-3">
                {briefing.missions.map((m, i) => {
                  const Icon = ICONS[i]
                  const complete = i < progress
                  return (
                    <motion.li
                      key={m.code}
                      className="flex items-center gap-4 border border-gold/10 bg-ink/40 px-4 py-3.5"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.25, duration: 0.7, ease }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 text-gold">
                        <Icon size={17} strokeWidth={1.4} />
                      </span>
                      <span className="flex-1">
                        <span className="block font-mono text-[0.6rem] tracking-[0.3em] text-mist">{m.code}</span>
                        <span className="block font-display text-base tracking-[0.14em] text-gold-light">{m.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[0.55rem] tracking-[0.14em] text-mist">
                        {complete ? 'VALIDÉE' : 'VERROUILLÉE'}
                      </span>
                    </motion.li>
                  )
                })}
              </ol>

              <motion.div
                className="mt-8 space-y-1 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 1 }}
              >
                {briefing.lines.map((l, i) => (
                  <p key={l} className={`font-serif text-xl italic ${i === 2 ? 'text-gold-light' : 'text-paper/85'}`}>
                    {l}
                  </p>
                ))}
                <p className="mx-auto max-w-sm pt-4 text-sm leading-relaxed text-mist">{briefing.objective}</p>
              </motion.div>

              <motion.div
                className="mt-8 flex flex-col items-center gap-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
              >
                <DifficultyPicker value={difficulty} onChange={onChoose} locked={progress > 0} />
                <ProgressBar value={progress} />
                <GoldButton pulse={!!difficulty} onClick={onLaunch} disabled={!difficulty}>
                  {difficulty ? briefing.cta : briefing.chooseFirst}
                </GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Scene>
  )
}

function DifficultyPicker({
  value,
  onChange,
  locked,
}: {
  value: Difficulty | null
  onChange: (d: Difficulty) => void
  locked: boolean
}) {
  const { play } = useAudio()
  return (
    <fieldset className="w-full">
      <legend className="eyebrow mb-4 w-full text-center">{briefing.chooseLevel}</legend>
      <div role="radiogroup" className="grid gap-2.5 sm:grid-cols-3">
        {DIFFICULTIES.map((d) => {
          const selected = value === d.id
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={locked && !selected}
              onClick={() => {
                if (locked) return
                onChange(d.id)
                play('tick')
              }}
              className={`flex items-center gap-3 border px-4 py-3 text-left transition-colors sm:flex-col sm:items-center sm:gap-2 sm:px-3 sm:py-4 sm:text-center ${
                selected
                  ? 'border-gold bg-gold/10 shadow-[0_0_24px_-8px_rgba(214,181,116,0.7)]'
                  : 'border-gold/15 bg-ink/40 hover:border-gold/40 disabled:opacity-40'
              }`}
            >
              <span className="flex shrink-0 gap-0.5 text-gold" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <Star key={n} size={13} strokeWidth={1.5} fill={n <= d.stars ? 'currentColor' : 'none'} className={n <= d.stars ? '' : 'opacity-30'} />
                ))}
              </span>
              <span className="flex-1">
                <span className={`block font-display text-[0.95rem] tracking-[0.08em] ${selected ? 'text-gold-light' : 'text-paper'}`}>
                  {d.name}
                </span>
                <span className="block font-mono text-[0.55rem] tracking-[0.22em] text-gold/80 uppercase">{d.audience}</span>
                <span className="mt-1 block text-xs leading-snug text-mist">{d.description}</span>
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
