import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

interface Props {
  /** 0 = calme, 1 = normal, 2 = intense (coffre, révélation). */
  intensity?: 0 | 1 | 2
}

interface Particle {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  phase: number
  twinkle: number
  hue: number
}

const DENSITY = [0.45, 1, 1.8]

/** Poussière dorée en suspension + un halo lumineux qui dérive lentement. Un seul canvas, ~60 fps, en pause onglet masqué. */
export function ParticleBackground({ intensity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const intensityRef = useRef(intensity)
  const reduce = useReducedMotion()

  useEffect(() => {
    intensityRef.current = intensity
  }, [intensity])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let raf = 0
    let last = performance.now()
    let time = 0

    const spawn = (anywhere: boolean): Particle => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 10,
      r: Math.random() < 0.08 ? 1.6 + Math.random() * 1.6 : 0.4 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 6,
      vy: -(4 + Math.random() * 14),
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.6 + Math.random() * 1.8,
      hue: Math.random(),
    })

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.min(160, Math.round(((width * height) / 9000) * DENSITY[2]))
      particles = Array.from({ length: target }, () => spawn(true))
    }

    const draw = (dt: number) => {
      time += dt
      ctx.clearRect(0, 0, width, height)

      // Halo qui se promène lentement (la « petite lumière »).
      const lx = width * (0.5 + 0.32 * Math.sin(time * 0.07))
      const ly = height * (0.42 + 0.2 * Math.sin(time * 0.05 + 1.3))
      const radius = Math.max(width, height) * 0.38
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius)
      glow.addColorStop(0, 'rgba(214,181,116,0.075)')
      glow.addColorStop(1, 'rgba(214,181,116,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      const active = Math.round(particles.length * (DENSITY[intensityRef.current] / DENSITY[2]))
      const speed = 0.7 + intensityRef.current * 0.45
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < active; i++) {
        const p = particles[i]
        p.x += (p.vx + Math.sin(time * 0.6 + p.phase) * 4) * dt * speed
        p.y += p.vy * dt * speed
        if (p.y < -10 || p.x < -10 || p.x > width + 10) particles[i] = spawn(false)
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * p.twinkle + p.phase))
        const color = p.hue > 0.7 ? '241,221,170' : '214,181,116'
        if (p.r > 1.5) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5)
          g.addColorStop(0, `rgba(${color},${alpha * 0.55})`)
          g.addColorStop(1, `rgba(${color},0)`)
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = `rgba(${color},${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      draw(dt)
      raf = requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    resize()
    if (reduce) draw(0)
    else raf = requestAnimationFrame(loop)

    const onResize = () => {
      resize()
      if (reduce) draw(0)
    }
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduce])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />
}
