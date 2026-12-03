/**
 * Sons entièrement synthétisés avec la Web Audio API :
 * aucun fichier à télécharger, rien ne joue sans l'accord de l'utilisateur.
 */

export type SoundCue = 'click' | 'type' | 'error' | 'success' | 'unlock' | 'chest' | 'reveal' | 'whoosh' | 'tick'

interface ToneOptions {
  type?: OscillatorType
  gain?: number
  attack?: number
  wet?: number
  detune?: number
}

const NOTE = {
  A1: 55,
  E2: 82.41,
  A2: 110,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
} as const

const BELLS = [NOTE.E5, NOTE.G5, NOTE.A5, NOTE.B5, NOTE.D6, NOTE.E6]

class SoundManager {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private dry: GainNode | null = null
  private wet: GainNode | null = null
  private ambienceNodes: AudioNode[] = []
  private ambienceTimer: number | null = null
  private ambienceGain: GainNode | null = null
  private enabled = false
  private lastTypeAt = 0

  get isEnabled(): boolean {
    return this.enabled
  }

  get isSupported(): boolean {
    return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window)
  }

  /** Doit être appelé depuis un geste utilisateur (clic, toucher, touche). */
  async setEnabled(on: boolean): Promise<void> {
    this.enabled = on
    if (on) {
      const ctx = this.ensureContext()
      if (!ctx || !this.master) return
      if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined)
      this.master.gain.cancelScheduledValues(ctx.currentTime)
      this.master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.2)
      this.startAmbience()
    } else if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime)
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15)
      this.stopAmbience()
    }
  }

  /** Coupe/relance le contexte quand l'onglet est masqué (économie de batterie). */
  handleVisibility(hidden: boolean): void {
    if (!this.ctx) return
    if (hidden) void this.ctx.suspend().catch(() => undefined)
    else if (this.enabled) void this.ctx.resume().catch(() => undefined)
  }

  play(cue: SoundCue): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return
    const t = this.ctx.currentTime + 0.01
    try {
      switch (cue) {
        case 'click':
          this.tone(NOTE.A5, t, 0.09, { gain: 0.06, wet: 0.2 })
          this.tone(NOTE.E6, t + 0.03, 0.08, { gain: 0.03, wet: 0.3 })
          break
        case 'type': {
          const now = performance.now()
          if (now - this.lastTypeAt < 45) return
          this.lastTypeAt = now
          this.noise(t, 0.018, { gain: 0.035, highpass: 3500 })
          break
        }
        case 'tick':
          this.noise(t, 0.03, { gain: 0.08, highpass: 1800, lowpass: 6000 })
          this.tone(1800, t, 0.03, { type: 'square', gain: 0.012 })
          break
        case 'error':
          this.tone(196, t, 0.16, { type: 'sawtooth', gain: 0.05, wet: 0.1 })
          this.tone(147, t + 0.16, 0.26, { type: 'sawtooth', gain: 0.05, wet: 0.15 })
          break
        case 'success':
          ;[NOTE.E5, NOTE.G5, NOTE.B5, NOTE.E6].forEach((f, i) => this.bell(f, t + i * 0.09, 1.4, 0.07))
          break
        case 'unlock':
          ;[0, 0.11, 0.2].forEach((d) => this.noise(t + d, 0.04, { gain: 0.14, highpass: 900, lowpass: 5000 }))
          this.tone(220, t + 0.25, 0.5, { type: 'triangle', gain: 0.06, wet: 0.3 })
          this.bell(NOTE.A5, t + 0.32, 1.6, 0.06)
          break
        case 'whoosh':
          this.sweep(t, 0.9)
          break
        case 'chest':
          this.chestSequence(t)
          break
        case 'reveal':
          ;[NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6, NOTE.G6].forEach((f, i) =>
            this.bell(f, t + i * 0.12, 2.4, 0.06),
          )
          break
      }
    } catch {
      // Un son raté ne doit jamais casser l'expérience.
    }
  }

  // ---------------------------------------------------------------------------

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx
    if (!this.isSupported) return null
    const Ctor: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const dry = ctx.createGain()
    dry.connect(master)

    const reverb = ctx.createConvolver()
    reverb.buffer = this.impulse(ctx, 2.8)
    const wet = ctx.createGain()
    wet.gain.value = 0.9
    wet.connect(reverb)
    reverb.connect(master)

    this.ctx = ctx
    this.master = master
    this.dry = dry
    this.wet = wet
    return ctx
  }

  private impulse(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch)
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3)
    }
    return buffer
  }

  private route(node: AudioNode, wetAmount: number): void {
    if (!this.dry || !this.wet || !this.ctx) return
    node.connect(this.dry)
    if (wetAmount > 0) {
      const send = this.ctx.createGain()
      send.gain.value = wetAmount
      node.connect(send)
      send.connect(this.wet)
    }
  }

  private tone(freq: number, start: number, dur: number, opts: ToneOptions = {}): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = opts.type ?? 'sine'
    osc.frequency.value = freq
    if (opts.detune) osc.detune.value = opts.detune
    const peak = opts.gain ?? 0.1
    const attack = opts.attack ?? 0.005
    env.gain.setValueAtTime(0.0001, start)
    env.gain.exponentialRampToValueAtTime(peak, start + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    osc.connect(env)
    this.route(env, opts.wet ?? 0)
    osc.start(start)
    osc.stop(start + dur + 0.05)
  }

  /** Cloche : fondamentale + partiels inharmoniques, longue résonance. */
  private bell(freq: number, start: number, dur: number, gain: number): void {
    this.tone(freq, start, dur, { gain, wet: 0.55 })
    this.tone(freq * 2.01, start, dur * 0.6, { gain: gain * 0.35, wet: 0.6 })
    this.tone(freq * 3.03, start, dur * 0.3, { gain: gain * 0.15, wet: 0.7 })
  }

  private noise(start: number, dur: number, opts: { gain: number; highpass?: number; lowpass?: number }): void {
    const ctx = this.ctx!
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
    const src = ctx.createBufferSource()
    src.buffer = buffer
    let node: AudioNode = src
    if (opts.highpass) {
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = opts.highpass
      node.connect(hp)
      node = hp
    }
    if (opts.lowpass) {
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = opts.lowpass
      node.connect(lp)
      node = lp
    }
    const env = ctx.createGain()
    env.gain.value = opts.gain
    node.connect(env)
    this.route(env, 0.15)
    src.start(start)
  }

  private sweep(start: number, dur: number): void {
    const ctx = this.ctx!
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, start)
    bp.frequency.exponentialRampToValueAtTime(3200, start + dur * 0.6)
    bp.frequency.exponentialRampToValueAtTime(900, start + dur)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, start)
    env.gain.exponentialRampToValueAtTime(0.05, start + dur * 0.5)
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    src.connect(bp)
    bp.connect(env)
    this.route(env, 0.4)
    src.start(start)
  }

  /** Ouverture du coffre : impact grave, montée, puis carillon festif. */
  private chestSequence(t: number): void {
    this.tone(NOTE.A1, t, 1.6, { type: 'triangle', gain: 0.22, wet: 0.3 })
    this.noise(t, 0.12, { gain: 0.2, lowpass: 400 })
    this.sweep(t + 0.2, 1.6)
    this.tone(NOTE.A2, t + 0.2, 2.4, { type: 'sawtooth', gain: 0.025, attack: 1.2, wet: 0.6 })
    this.tone(NOTE.E2 * 2, t + 0.2, 2.4, { type: 'sawtooth', gain: 0.02, attack: 1.2, wet: 0.6, detune: 6 })
    const arp = [NOTE.A5 / 2, NOTE.C5, NOTE.E5, NOTE.A5, NOTE.C6, NOTE.E6]
    arp.forEach((f, i) => this.bell(f, t + 1.5 + i * 0.1, 2.6, 0.065))
    ;[NOTE.G6, NOTE.E6, NOTE.D6, NOTE.E6].forEach((f, i) => this.bell(f, t + 2.3 + i * 0.16, 1.8, 0.03))
  }

  private startAmbience(): void {
    const ctx = this.ctx
    if (!ctx || this.ambienceGain) return
    const bus = ctx.createGain()
    bus.gain.setValueAtTime(0.0001, ctx.currentTime)
    bus.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 4)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 420
    lp.connect(bus)
    this.route(bus, 0.5)

    const nodes: AudioNode[] = [bus, lp]
    ;[
      [NOTE.A1, 0.05, 0],
      [NOTE.E2, 0.035, 4],
      [NOTE.A2, 0.025, -5],
    ].forEach(([f, g, detune]) => {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.value = f
      osc.detune.value = detune
      const gain = ctx.createGain()
      gain.gain.value = g
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.05 + Math.random() * 0.07
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = g * 0.6
      lfo.connect(lfoGain)
      lfoGain.connect(gain.gain)
      osc.connect(gain)
      gain.connect(lp)
      osc.start()
      lfo.start()
      nodes.push(osc, lfo, gain, lfoGain)
    })

    this.ambienceGain = bus
    this.ambienceNodes = nodes
    const scheduleBell = () => {
      if (!this.enabled || !this.ctx) return
      const f = BELLS[Math.floor(Math.random() * BELLS.length)]
      this.bell(f, this.ctx.currentTime + 0.05, 3, 0.018)
      this.ambienceTimer = window.setTimeout(scheduleBell, 5000 + Math.random() * 6000)
    }
    this.ambienceTimer = window.setTimeout(scheduleBell, 2500)
  }

  private stopAmbience(): void {
    if (this.ambienceTimer !== null) window.clearTimeout(this.ambienceTimer)
    this.ambienceTimer = null
    const ctx = this.ctx
    const bus = this.ambienceGain
    const nodes = this.ambienceNodes
    this.ambienceGain = null
    this.ambienceNodes = []
    if (!ctx || !bus) return
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3)
    window.setTimeout(() => {
      nodes.forEach((n) => {
        if (n instanceof OscillatorNode) n.stop()
        n.disconnect()
      })
    }, 1500)
  }
}

export const soundManager = new SoundManager()

/** Vibration haptique discrète (Android ; ignorée ailleurs). */
export function haptic(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
  } catch {
    /* non supporté */
  }
}
