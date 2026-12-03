import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

interface Options {
  /** Millisecondes par caractère. */
  speed?: number
  /** Pause entre deux lignes. */
  linePause?: number
  startDelay?: number
  onChar?: () => void
}

/**
 * Révèle une liste de lignes caractère par caractère.
 * Instantané si l'utilisateur préfère réduire les animations ; `skip()` affiche tout.
 */
export function useTypewriter(
  lines: readonly string[],
  { speed = 28, linePause = 320, startDelay = 300, onChar }: Options = {},
) {
  const reduce = useReducedMotion()
  const total = lines.reduce((n, l) => n + l.length, 0)
  const [count, setCount] = useState(reduce ? total : 0)
  const onCharRef = useRef(onChar)
  onCharRef.current = onChar

  useEffect(() => {
    if (reduce || count >= total) return
    // Position courante : fin de ligne → pause plus longue.
    let acc = 0
    let atLineEnd = false
    for (const line of lines) {
      acc += line.length
      if (count === acc && count > 0) atLineEnd = true
      if (acc >= count) break
    }
    const delay = count === 0 ? startDelay : atLineEnd ? linePause : speed
    const id = window.setTimeout(() => {
      setCount((c) => Math.min(c + 1, total))
      onCharRef.current?.()
    }, delay)
    return () => window.clearTimeout(id)
  }, [count, total, lines, speed, linePause, startDelay, reduce])

  const visible: string[] = []
  let remaining = count
  for (const line of lines) {
    if (remaining <= 0) {
      visible.push('')
      continue
    }
    visible.push(line.slice(0, remaining))
    remaining -= line.length
  }

  // Ligne en cours (pour placer le curseur clignotant).
  let activeLine = lines.length - 1
  let acc = 0
  for (let i = 0; i < lines.length; i++) {
    acc += lines[i].length
    if (count < acc) {
      activeLine = i
      break
    }
  }

  return { visible, done: count >= total, activeLine, skip: () => setCount(total) }
}
