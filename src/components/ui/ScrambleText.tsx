import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>*+=§'

interface Props {
  text: string
  /** Durée totale du déchiffrement (ms). */
  duration?: number
  className?: string
}

/** Texte qui se « déchiffre » : caractères aléatoires qui se stabilisent de gauche à droite. */
export function ScrambleText({ text, duration = 1200, className }: Props) {
  const reduce = useReducedMotion()
  const [output, setOutput] = useState(reduce ? text : '')

  useEffect(() => {
    if (reduce) {
      setOutput(text)
      return
    }
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const fixed = Math.floor(progress * text.length)
      let next = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (i < fixed || ch === ' ' || ch === '.') next += ch
        else next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }
      setOutput(next)
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, duration, reduce])

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{output}</span>
    </span>
  )
}
