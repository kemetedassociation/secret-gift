import { Fragment } from 'react'
import { glyphName, type Glyph } from '../../data/puzzles'

const PATHS: Record<Glyph, string> = {
  '★': 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z',
  '●': 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  '▲': 'M12 3.5l9 16H3z',
  '◆': 'M12 3l8 9-8 9-8-9z',
}

/** Symbole dessiné en SVG : même taille et même forme sur tous les appareils (les polices varient). */
export function GlyphIcon({ glyph, className = '' }: { glyph: Glyph; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block h-[1.05em] w-[1.05em] align-[-0.15em] ${className}`} aria-hidden="true">
      <path d={PATHS[glyph]} fill="currentColor" />
    </svg>
  )
}

/** Texte où ★ ● ▲ ◆ sont remplacés par leurs icônes (nom lu par les lecteurs d'écran). */
export function GlyphText({ text }: { text: string }) {
  const parts = text.split(/([★●▲◆])/)
  return (
    <>
      {parts.map((part, i) =>
        /^[★●▲◆]$/.test(part) ? (
          <Fragment key={i}>
            <GlyphIcon glyph={part as Glyph} />
            <span className="sr-only">{glyphName(part as Glyph)}</span>
          </Fragment>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
