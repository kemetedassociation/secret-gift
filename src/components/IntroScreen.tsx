import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { intro } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'
import { ScrambleText } from './ui/ScrambleText'

interface Props {
  onStart: () => void
}

type Stage = 'black' | 'classified' | 'incoming' | 'line1' | 'line2' | 'title'

const TIMELINE: [Stage, number][] = [
  ['classified', 700],
  ['incoming', 2700],
  ['line1', 5200],
  ['line2', 7600],
  ['title', 10400],
]

const ease = [0.22, 1, 0.36, 1] as const

export function IntroScreen({ onStart }: Props) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState<Stage>(reduce ? 'title' : 'black')
  const { play } = useAudio()

  useEffect(() => {
    if (reduce) return
    // On n'avance jamais en arrière (si l'intro a été passée, les minuteries restantes ne font rien).
    const order = (s: Stage) => (s === 'black' ? -1 : TIMELINE.findIndex(([t]) => t === s))
    const ids = TIMELINE.map(([s, at]) =>
      window.setTimeout(() => setStage((prev) => (order(s) > order(prev) ? s : prev)), at),
    )
    return () => ids.forEach(window.clearTimeout)
  }, [reduce])

  useEffect(() => {
    if (stage === 'classified') play('tick')
    if (stage === 'incoming') play('whoosh')
    if (stage === 'title') play('reveal')
  }, [stage, play])

  const showClassified = stage === 'classified' || stage === 'incoming'
  const showLines = stage === 'line1' || stage === 'line2'

  return (
    <Scene label="Introduction">
      <div className="relative flex min-h-[60vh] w-full flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {showClassified && (
            <motion.div
              key="classified"
              className="flex flex-col items-center gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 1 }}
            >
              <div className="flex flex-col items-center gap-4">
                <div className="hairline w-24" />
                <p className="font-mono text-[0.72rem] tracking-[0.5em] text-gold sm:text-sm">
                  <ScrambleText text={intro.classified} duration={1400} />
                </p>
                <div className="hairline w-24" />
              </div>
              <div className="h-16">
                {stage === 'incoming' && (
                  <motion.div
                    className="flex flex-col items-center gap-4"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <p className="caret font-mono text-[0.68rem] tracking-[0.4em] text-paper/80">
                      <ScrambleText text={`${intro.incoming}...`} duration={900} />
                    </p>
                    <TransmissionWave />
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {showLines && (
            <motion.div
              key="lines"
              className="flex max-w-xl flex-col items-center gap-6 px-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 1.1 } }}
            >
              <motion.p
                className="font-serif text-[1.65rem] leading-snug text-paper/90 italic sm:text-4xl"
                initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.6, ease }}
              >
                « {intro.lines[0]} »
              </motion.p>
              {stage === 'line2' && (
                <motion.p
                  className="font-serif text-[1.65rem] leading-snug text-gold-light italic sm:text-4xl"
                  initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1.6, ease }}
                >
                  « {intro.lines[1]} »
                </motion.p>
              )}
            </motion.div>
          )}

          {stage === 'title' && (
            <motion.div
              key="title"
              className="flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
            >
              <motion.div
                className="mb-8 flex items-center gap-4"
                initial={{ opacity: 0, scaleX: 0.3 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 1.6, ease }}
              >
                <span className="hairline w-14 sm:w-24" />
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                <span className="hairline w-14 sm:w-24" />
              </motion.div>
              <motion.h1
                className="text-gold-sheen animate-sheen font-display text-[2.7rem] leading-[1.02] font-medium tracking-[0.08em] min-[400px]:text-5xl sm:text-7xl"
                initial={{ opacity: 0, letterSpacing: '0.3em', filter: 'blur(12px)' }}
                animate={{ opacity: 1, letterSpacing: '0.08em', filter: 'blur(0px)' }}
                transition={{ duration: 2.2, ease }}
              >
                THE SECRET
                <br />
                GIFT
              </motion.h1>
              <motion.p
                className="mt-6 font-mono text-[0.66rem] tracking-[0.55em] text-mist sm:text-xs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 1.2 }}
              >
                {intro.subtitle}
              </motion.p>
              <motion.div
                className="mt-14"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2, duration: 1, ease }}
              >
                <GoldButton pulse onClick={onStart} autoFocus>
                  {intro.cta}
                </GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {stage !== 'title' && (
        <motion.button
          type="button"
          onClick={() => setStage('title')}
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 px-4 py-3 font-mono text-[0.6rem] tracking-[0.3em] text-mist/70 transition-colors hover:text-gold-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 1 }}
        >
          PASSER L'INTRODUCTION
        </motion.button>
      )}
    </Scene>
  )
}

/** Onde de transmission numérique. */
function TransmissionWave() {
  return (
    <div className="flex h-6 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <span
          key={i}
          className="signal-bar w-[2px] rounded-full bg-gold/70"
          style={{
            height: `${30 + Math.abs(Math.sin(i * 0.9)) * 70}%`,
            animationDelay: `${(i % 8) * 0.09}s`,
            animationDuration: `${0.7 + (i % 5) * 0.15}s`,
          }}
        />
      ))}
    </div>
  )
}
