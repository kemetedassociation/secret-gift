import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

interface Props {
  /** Change cette valeur pour relancer l'explosion. */
  trigger: number
  /** Origine verticale (0 = haut, 1 = bas). */
  originY?: number
  /** Confettis (rubans) en plus des étincelles. */
  confetti?: boolean
}

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  w: number
  h: number
  life: number
  spark: boolean
  color: string
}

const COLORS = ['#D6B574', '#F1DDAA', '#A8874A', '#F4F1EA', '#D6B574', '#7A1823']

/** Explosion ponctuelle d'étincelles et de confettis dorés. */
export function GoldBurst({ trigger, originY = 0.45, confetti = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!trigger || reduce) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const ox = width / 2
    const oy = height * originY
    const count = confetti ? 170 : 90
    const pieces: Piece[] = Array.from({ length: count }, (_, i) => {
      const spark = !confetti || i % 3 === 0
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * (confetti ? 1.3 : 2)
      const speed = (spark ? 220 : 320) + Math.random() * (confetti ? 520 : 320)
      return {
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 12,
        w: spark ? 2 : 5 + Math.random() * 5,
        h: spark ? 2 : 9 + Math.random() * 8,
        life: 1,
        spark,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }
    })

    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, width, height)
      let alive = 0
      for (const p of pieces) {
        if (p.life <= 0) continue
        alive++
        p.vy += (p.spark ? 260 : 420) * dt
        p.vx *= p.spark ? 0.985 : 0.975
        p.vy *= p.spark ? 0.985 : 0.98
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        p.life -= dt * (p.spark ? 0.55 : 0.3)
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4))
        ctx.fillStyle = p.color
        if (p.spark) {
          ctx.shadowColor = '#F1DDAA'
          ctx.shadowBlur = 8
          ctx.beginPath()
          ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        } else {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.scale(1, Math.cos(p.rot * 1.7))
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
      if (alive > 0) raf = requestAnimationFrame(loop)
      else ctx.clearRect(0, 0, width, height)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [trigger, originY, confetti, reduce])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
      style={{ width: '100vw', height: '100vh' }}
    />
  )
}
