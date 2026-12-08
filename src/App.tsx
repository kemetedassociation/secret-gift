import { useCallback, useState, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { AudioProvider, useAudio } from './hooks/useAudio'
import { useExperience, type SceneId } from './hooks/useExperience'
import { difficultyInfo, getPuzzles, type PuzzleId } from './data/puzzles'
import { Certificate } from './components/Certificate'
import { CursorLight } from './components/CursorLight'
import { FinalScreen } from './components/FinalScreen'
import { FutureMessage } from './components/FutureMessage'
import { GiftReveal } from './components/GiftReveal'
import { Hud } from './components/Hud'
import { IntroScreen } from './components/IntroScreen'
import { Loader } from './components/Loader'
import { MissionBriefing } from './components/MissionBriefing'
import { ParticleBackground } from './components/ParticleBackground'
import { PuzzleOne } from './components/PuzzleOne'
import { PuzzleThree } from './components/PuzzleThree'
import { PuzzleTwo } from './components/PuzzleTwo'
import { TransmissionScreen } from './components/TransmissionScreen'
import { TreasureChest } from './components/TreasureChest'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <Experience />
      </AudioProvider>
    </MotionConfig>
  )
}

function Experience() {
  const [ready, setReady] = useState(false)
  const [chestOpened, setChestOpened] = useState(false)
  const { state, next, solve, restart, chooseDifficulty, progress } = useExperience()
  const { play } = useAudio()
  const { scene, solved, serial, difficulty } = state
  // Avant le choix (intro, briefing), le niveau intermédiaire sert de valeur par défaut.
  const level = difficultyInfo(difficulty ?? 'agent')
  const set = getPuzzles(level.id)

  const advance = useCallback(() => {
    play('whoosh')
    next()
  }, [next, play])

  const replay = useCallback(() => {
    setChestOpened(false)
    play('whoosh')
    restart()
  }, [restart, play])

  const onChestOpened = useCallback(() => setChestOpened(true), [])

  const puzzleProps = (id: PuzzleId) => ({
    progress,
    alreadySolved: solved.includes(id),
    onSolved: () => solve(id),
    onContinue: advance,
    hintsAfter: level.hintsAfter,
  })

  const scenes: Record<SceneId, () => ReactNode> = {
    intro: () => <IntroScreen onStart={advance} />,
    transmission: () => <TransmissionScreen onAccept={advance} />,
    briefing: () => (
      <MissionBriefing progress={progress} difficulty={difficulty} onChoose={chooseDifficulty} onLaunch={advance} />
    ),
    code: () => <PuzzleOne puzzle={set.code} {...puzzleProps('code')} />,
    invisible: () => <PuzzleTwo puzzle={set.invisible} {...puzzleProps('invisible')} />,
    lock: () => <PuzzleThree puzzle={set.lock} {...puzzleProps('lock')} />,
    chest: () => <TreasureChest onReveal={advance} onOpened={onChestOpened} />,
    reveal: () => <GiftReveal onNext={advance} />,
    certificate: () => <Certificate serial={serial} level={level.certificateLevel} onNext={advance} />,
    future: () => <FutureMessage onNext={advance} />,
    final: () => <FinalScreen onReplay={replay} />,
  }

  const intensity = scene === 'reveal' || (scene === 'chest' && chestOpened) ? 2 : scene === 'transmission' ? 0 : 1

  return (
    <div className="stage grain relative min-h-dvh overflow-x-hidden">
      <ParticleBackground intensity={ready ? intensity : 0} />
      <CursorLight />
      {scene === 'transmission' && <div className="scanline" aria-hidden="true" />}

      <AnimatePresence mode="wait">
        {!ready ? (
          <Loader key="loader" onReady={() => setReady(true)} />
        ) : (
          <motion.main
            key="experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          >
            <Hud showBadge={scene !== 'intro'} />
            <AnimatePresence mode="wait">
              <motion.div
                key={scene}
                initial={{ opacity: 0, scale: 0.985, filter: 'blur(8px)' }}
                // filter/transform retirés en fin d'animation : sinon les éléments `fixed` des scènes
                // (confettis, boutons) seraient positionnés par rapport à ce conteneur.
                animate={{
                  opacity: 1,
                  scale: 1,
                  filter: 'blur(0px)',
                  transitionEnd: { filter: 'none', transform: 'none' },
                }}
                exit={{ opacity: 0, scale: 1.015, filter: 'blur(6px)' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {scenes[scene]()}
              </motion.div>
            </AnimatePresence>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  )
}
