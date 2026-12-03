import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'

interface Props {
  value: number
  total?: number
  className?: string
}

/** Jauge « PROGRESSION : n / 3 » avec compteur animé et segments lumineux. */
export function ProgressBar({ value, total = 3, className = '' }: Props) {
  const count = useMotionValue(value)
  const rounded = useTransform(count, (v) => Math.round(v).toString())

  useEffect(() => {
    const controls = animate(count, value, { duration: 1.2, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [count, value])

  return (
    <div
      className={`w-full max-w-xs ${className}`}
      role="progressbar"
      aria-label="Progression de la mission"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-valuetext={`${value} épreuve${value > 1 ? 's' : ''} sur ${total}`}
    >
      <div className="mb-2 flex items-baseline justify-between font-mono text-[0.64rem] tracking-[0.3em] text-mist">
        <span>PROGRESSION</span>
        <span className="text-gold-light">
          <motion.span>{rounded}</motion.span>
          <span className="text-mist"> / {total}</span>
        </span>
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => {
          const filled = i < value
          return (
            <div key={i} className="relative h-[3px] flex-1 overflow-hidden bg-gold/10">
              <motion.div
                className="absolute inset-0 origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-light"
                initial={false}
                animate={{ scaleX: filled ? 1 : 0 }}
                transition={{ duration: 0.9, delay: filled ? 0.25 + i * 0.1 : 0, ease: [0.22, 1, 0.36, 1] }}
              />
              {filled && (
                <motion.div
                  className="absolute inset-0 shadow-[0_0_12px_2px_rgba(214,181,116,0.6)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.5] }}
                  transition={{ duration: 1.4, delay: 0.4 }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
