import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { useAudio } from '../../hooks/useAudio'

type Variant = 'primary' | 'ghost' | 'subtle'

interface Props extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  pulse?: boolean
  icon?: ReactNode
  children: ReactNode
  /** Joue le petit son de clic (par défaut oui). */
  sound?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
}

const base =
  'group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-[2px] font-mono uppercase transition-[color,background-color,border-color,box-shadow,opacity] duration-500 disabled:opacity-40'

const variants: Record<Variant, string> = {
  primary:
    'border border-gold/80 bg-gradient-to-b from-gold/[0.12] to-gold/[0.03] px-7 py-3.5 text-[0.78rem] tracking-[0.28em] text-gold-light hover:border-gold-light hover:from-gold/[0.22] hover:to-gold/[0.08] hover:text-paper hover:shadow-[0_0_40px_-8px_rgba(214,181,116,0.65)]',
  ghost:
    'border border-gold/25 px-5 py-3 text-[0.7rem] tracking-[0.24em] text-gold/90 hover:border-gold/60 hover:text-gold-light',
  subtle: 'px-3 py-2 text-[0.68rem] tracking-[0.22em] text-mist hover:text-gold-light',
}

/** Bouton signature : contour doré, reflet métallique qui balaie au survol, pulsation optionnelle. */
export const GoldButton = forwardRef<HTMLButtonElement, Props>(function GoldButton(
  {
    variant = 'primary',
    pulse = false,
    icon,
    children,
    className = '',
    onClick,
    sound = true,
    type = 'button',
    ...rest
  },
  ref,
) {
  const { play } = useAudio()
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${variants[variant]} ${pulse ? 'animate-pulse-ring' : ''} ${className}`}
      onClick={(e) => {
        if (sound) play('click')
        onClick?.(e)
      }}
      {...rest}
    >
      {variant !== 'subtle' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold-light/25 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[400%]"
        />
      )}
      {icon && <span className="relative shrink-0">{icon}</span>}
      <span className="relative">{children}</span>
    </motion.button>
  )
})
