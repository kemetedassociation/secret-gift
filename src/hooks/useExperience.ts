import { useCallback, useEffect, useReducer } from 'react'
import { PUZZLE_ORDER, type PuzzleId } from '../data/puzzles'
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
}

export type ExperienceAction =
  { type: 'next' } | { type: 'goto'; scene: SceneId } | { type: 'solve'; puzzle: PuzzleId } | { type: 'restart' }

const STORAGE_KEY = 'secret-gift-2026:v1'

export function initialState(): ExperienceState {
  return { scene: 'intro', solved: [], serial: makeSerial() }
}

/** On ne peut pas atteindre une scène si les épreuves précédentes ne sont pas résolues. */
export function canEnter(scene: SceneId, solved: readonly PuzzleId[]): boolean {
  const index = SCENES.indexOf(scene)
  const required = PUZZLE_ORDER.filter((p) => SCENES.indexOf(p) < index)
  return required.every((p) => solved.includes(p))
}

export function experienceReducer(state: ExperienceState, action: ExperienceAction): ExperienceState {
  switch (action.type) {
    case 'next': {
      const index = SCENES.indexOf(state.scene)
      const next = SCENES[Math.min(index + 1, SCENES.length - 1)]
      return canEnter(next, state.solved) ? { ...state, scene: next } : state
    }
    case 'goto':
      return canEnter(action.scene, state.solved) ? { ...state, scene: action.scene } : state
    case 'solve':
      return state.solved.includes(action.puzzle) ? state : { ...state, solved: [...state.solved, action.puzzle] }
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
    // L'intro se rejoue toujours depuis le début pour garder l'effet cinéma.
    return { scene: canEnter(scene, solved) && scene !== 'intro' ? scene : 'intro', solved, serial }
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

  return { state, next, goto, solve, restart, progress: state.solved.length }
}
