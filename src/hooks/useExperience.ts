import { useCallback, useEffect, useReducer } from 'react'
import { DIFFICULTY_IDS, PUZZLE_ORDER, type Difficulty, type PuzzleId } from '../data/puzzles'
import { makeSerial } from '../utils/pdfGenerator'

export const SCENES = [
  'intro',
  'transmission',
  'briefing',
  'code',
  'invisible',
  'lock',
  'chest',
  'reveal',
  'certificate',
  'future',
  'final',
] as const

export type SceneId = (typeof SCENES)[number]

export interface ExperienceState {
  scene: SceneId
  solved: PuzzleId[]
  serial: string
  /** Niveau choisi au briefing ; null tant que le joueur n'a pas choisi. */
  difficulty: Difficulty | null
}

export type ExperienceAction =
  | { type: 'next' }
  | { type: 'goto'; scene: SceneId }
  | { type: 'solve'; puzzle: PuzzleId }
  | { type: 'difficulty'; difficulty: Difficulty }
  | { type: 'restart' }

const STORAGE_KEY = 'secret-gift-2026:v2'

export function initialState(): ExperienceState {
  return { scene: 'intro', solved: [], serial: makeSerial(), difficulty: null }
}

/**
 * On ne peut pas atteindre une scène si les épreuves précédentes ne sont pas résolues,
 * ni commencer les épreuves sans avoir choisi un niveau.
 */
export function canEnter(scene: SceneId, solved: readonly PuzzleId[], difficulty: Difficulty | null = 'agent'): boolean {
  const index = SCENES.indexOf(scene)
  if (index > SCENES.indexOf('briefing') && !difficulty) return false
  const required = PUZZLE_ORDER.filter((p) => SCENES.indexOf(p) < index)
  return required.every((p) => solved.includes(p))
}

export function experienceReducer(state: ExperienceState, action: ExperienceAction): ExperienceState {
  switch (action.type) {
    case 'next': {
      const index = SCENES.indexOf(state.scene)
      const next = SCENES[Math.min(index + 1, SCENES.length - 1)]
      return canEnter(next, state.solved, state.difficulty) ? { ...state, scene: next } : state
    }
    case 'goto':
      return canEnter(action.scene, state.solved, state.difficulty) ? { ...state, scene: action.scene } : state
    case 'solve':
      return state.solved.includes(action.puzzle) ? state : { ...state, solved: [...state.solved, action.puzzle] }
    case 'difficulty':
      // Le niveau se choisit avant la première épreuve et ne change plus ensuite.
      return state.solved.length > 0 ? state : { ...state, difficulty: action.difficulty }
    case 'restart':
      return initialState()
  }
}

function load(): ExperienceState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<ExperienceState>
    const solved = (parsed.solved ?? []).filter((p): p is PuzzleId => PUZZLE_ORDER.includes(p as PuzzleId))
    const scene = SCENES.includes(parsed.scene as SceneId) ? (parsed.scene as SceneId) : 'intro'
    const serial = typeof parsed.serial === 'string' ? parsed.serial : makeSerial()
    const difficulty = DIFFICULTY_IDS.includes(parsed.difficulty as Difficulty) ? (parsed.difficulty as Difficulty) : null
    // L'intro se rejoue toujours depuis le début pour garder l'effet cinéma.
    const resumable = canEnter(scene, solved, difficulty) && scene !== 'intro'
    return { scene: resumable ? scene : 'intro', solved: difficulty ? solved : [], serial, difficulty }
  } catch {
    return initialState()
  }
}

export function useExperience() {
  const [state, dispatch] = useReducer(experienceReducer, undefined, load)

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* navigation privée : on continue sans sauvegarde */
    }
  }, [state])

  const next = useCallback(() => dispatch({ type: 'next' }), [])
  const goto = useCallback((scene: SceneId) => dispatch({ type: 'goto', scene }), [])
  const solve = useCallback((puzzle: PuzzleId) => dispatch({ type: 'solve', puzzle }), [])
  const restart = useCallback(() => dispatch({ type: 'restart' }), [])
  const chooseDifficulty = useCallback((difficulty: Difficulty) => dispatch({ type: 'difficulty', difficulty }), [])

  return { state, next, goto, solve, restart, chooseDifficulty, progress: state.solved.length }
}
