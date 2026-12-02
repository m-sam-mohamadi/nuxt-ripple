export interface RippleOptions {
  enabled: boolean
  selector: string
  color: string
  opacity: number
  duration: number
  easing: string
  centered: boolean
  maxRipples: number
  respectReducedMotion: boolean
  /** Attribute used to opt an element out. */
  excludeAttribute: string
}

export type RippleOptionsInput = Partial<RippleOptions>

export interface RippleEngine {
  mount(root?: Document | HTMLElement): void
  destroy(): void
  update(options: RippleOptionsInput): void
}

export interface Point {
  x: number
  y: number
}

export interface ElementGeometry {
  width: number
  height: number
  x: number
  y: number
  radius: string
}
