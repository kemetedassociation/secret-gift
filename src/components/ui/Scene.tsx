import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  /** Nom de la scène annoncé aux lecteurs d'écran. */
  label: string
  children: ReactNode
  className?: string
}

/**
 * Conteneur commun à chaque scène : plein écran, centré, défilement vertical si besoin.
 * Le focus est déplacé sur la scène à son arrivée (navigation clavier et lecteurs d'écran).
 */
export function Scene({ label, children, className = '' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    ref.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      className={`relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col items-center justify-center px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-24 outline-none sm:px-8 ${className}`}
    >
      {children}
    </section>
  )
}
