import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { soundManager, type SoundCue } from '../utils/soundManager'

interface AudioContextValue {
  enabled: boolean
  supported: boolean
  /** Le visiteur a-t-il déjà choisi avec ou sans son ? */
  decided: boolean
  setEnabled: (on: boolean) => void
  toggle: () => void
  play: (cue: SoundCue) => void
}

const AudioCtx = createContext<AudioContextValue | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(false)
  const [decided, setDecided] = useState(false)

  const setEnabled = useCallback((on: boolean) => {
    setDecided(true)
    setEnabledState(on)
    void soundManager.setEnabled(on)
  }, [])

  const toggle = useCallback(() => setEnabled(!soundManager.isEnabled), [setEnabled])
  const play = useCallback((cue: SoundCue) => soundManager.play(cue), [])

  useEffect(() => {
    const onVisibility = () => soundManager.handleVisibility(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const value = useMemo(
    () => ({ enabled, decided, supported: soundManager.isSupported, setEnabled, toggle, play }),
    [enabled, decided, setEnabled, toggle, play],
  )

  return createElement(AudioCtx.Provider, { value }, children)
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx)
  if (!ctx) throw new Error('useAudio doit être utilisé dans <AudioProvider>')
  return ctx
}
