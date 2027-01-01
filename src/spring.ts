// A tiny interruptible spring, after Apple's "Designing Fluid Interfaces" (WWDC 2018).
// It is described by a damping ratio (1 = no overshoot) and a response in seconds,
// always continues from the value on screen and carries its velocity through a re-target.

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Where a flick would come to rest (Apple's projection, the same decay as scrolling). */
export function project(velocity: number, rate = 0.998) {
  return ((velocity / 1000) * rate) / (1 - rate)
}

/** Resist progressively past an edge instead of stopping hard. */
export function rubberband(over: number, dim: number, c = 0.55) {
  return (over * dim * c) / (dim + c * Math.abs(over))
}

/** Velocity in px/s from the last pointer samples. */
export class Tracker {
  private s: { v: number; t: number }[] = []
  push(v: number) { const t = performance.now(); this.s.push({ v, t }); while (this.s.length > 2 && t - this.s[0].t > 100) this.s.shift() }
  velocity() { const a = this.s[0], b = this.s[this.s.length - 1]; if (!a || !b || b.t - a.t < 1) return 0; return ((b.v - a.v) / (b.t - a.t)) * 1000 }
  reset() { this.s = [] }
}

export class Spring {
  value: number
  velocity = 0
  target: number
  private raf = 0
  private last = 0
  constructor(value: number, private onFrame: (v: number) => void, public damping = 1, public response = 0.35) {
    this.value = this.target = value
  }
  /** Jump with no motion: tracking a finger 1:1, or reduced motion. */
  set(v: number) { this.stop(); this.value = this.target = v; this.velocity = 0; this.onFrame(v) }
  /** Animate to a target from wherever the value is now, optionally handing off a velocity in px/s. */
  to(target: number, opts: { velocity?: number; damping?: number; response?: number } = {}) {
    this.target = target
    if (opts.velocity !== undefined) this.velocity = opts.velocity
    if (opts.damping !== undefined) this.damping = opts.damping
    if (opts.response !== undefined) this.response = opts.response
    if (reducedMotion()) { this.set(target); return }
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) }
  }
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0 }
  private tick = (now: number) => {
    let dt = Math.min(0.064, (now - this.last) / 1000)
    this.last = now
    const k = Math.pow((2 * Math.PI) / this.response, 2)
    const c = (4 * Math.PI * this.damping) / this.response
    while (dt > 0) {
      const h = Math.min(dt, 1 / 240)
      this.velocity += (-k * (this.value - this.target) - c * this.velocity) * h
      this.value += this.velocity * h
      dt -= h
    }
    if (Math.abs(this.value - this.target) < 0.3 && Math.abs(this.velocity) < 8) {
      this.value = this.target; this.velocity = 0; this.raf = 0; this.onFrame(this.value); return
    }
    this.onFrame(this.value)
    this.raf = requestAnimationFrame(this.tick)
  }
}

/** A short tap of haptic feedback, only for meaningful moments (a snap, a commit). Ignored where unsupported. */
export function haptic(ms = 8) { try { navigator.vibrate?.(ms) } catch { /* not supported */ } }
