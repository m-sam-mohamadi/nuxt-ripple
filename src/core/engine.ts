import { defaultOptions } from './defaults'
import { createEventManager } from './event-manager'
import type { RippleEngine, RippleOptions, RippleOptionsInput } from './types'

function normalizeOptions(input: RippleOptionsInput): RippleOptions {
  const merged = { ...defaultOptions, ...input }
  return {
    ...merged,
    selector: typeof merged.selector === 'string' && merged.selector.trim()
      ? merged.selector
      : defaultOptions.selector,
    color: typeof merged.color === 'string' && merged.color.trim()
      ? merged.color
      : defaultOptions.color,
    opacity: Number.isFinite(merged.opacity)
      ? Math.min(1, Math.max(0, merged.opacity))
      : defaultOptions.opacity,
    duration: Number.isFinite(merged.duration)
      ? Math.max(0, merged.duration)
      : defaultOptions.duration,
    maxRipples: Number.isFinite(merged.maxRipples)
      ? Math.max(1, Math.floor(merged.maxRipples))
      : defaultOptions.maxRipples,
    easing: typeof merged.easing === 'string' && merged.easing.trim()
      ? merged.easing
      : defaultOptions.easing,
  }
}

export function createRippleEngine(input: RippleOptionsInput = {}): RippleEngine {
  let options = normalizeOptions(input)
  const events = createEventManager(() => options)

  return {
    mount(root?: Document | HTMLElement) {
      // Do not evaluate `document` in a default parameter: mount() must remain
      // safe when called from an SSR process where no DOM globals exist.
      if (typeof document === 'undefined' || typeof window === 'undefined')
        return
      events.mount(root ?? document)
    },
    destroy() {
      events.destroy()
    },
    update(nextOptions) {
      options = normalizeOptions({ ...options, ...nextOptions })
    },
  }
}
