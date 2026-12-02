import { createRipple } from './ripple-manager'
import { resolveRippleTarget } from './target-resolver'
import type { RippleOptions } from './types'

export function createEventManager(getOptions: () => RippleOptions) {
  let root: Document | HTMLElement | null = null
  let mounted = false
  const activeDisposers = new Set<() => void>()

  const startRipple = (target: HTMLElement, x: number, y: number, options: RippleOptions) => {
    let dispose: (() => void) | null = null
    dispose = createRipple(target, { x, y }, options, () => {
      if (dispose)
        activeDisposers.delete(dispose)
    })

    if (dispose)
      activeDisposers.add(dispose)
  }

  const onPointerDown = (event: PointerEvent) => {
    const options = getOptions()
    if (!options.enabled || event.button !== 0 || event.isPrimary === false)
      return

    const target = resolveRippleTarget(event, options)
    if (!target)
      return

    startRipple(target, event.clientX, event.clientY, options)
  }

  // Keyboard and assistive-technology activation generally produces click
  // events with detail === 0. Pointer activation is handled by pointerdown.
  const onClick = (event: MouseEvent) => {
    if (event.detail !== 0)
      return

    const options = getOptions()
    if (!options.enabled)
      return

    const target = resolveRippleTarget(event, options)
    if (!target)
      return

    const rect = target.getBoundingClientRect()
    startRipple(target, rect.left + rect.width / 2, rect.top + rect.height / 2, {
      ...options,
      centered: true,
    })
  }

  return {
    mount(nextRoot: Document | HTMLElement) {
      if (mounted)
        return
      root = nextRoot
      root.addEventListener('pointerdown', onPointerDown as EventListener, { passive: true })
      root.addEventListener('click', onClick as EventListener)
      mounted = true
    },
    destroy() {
      if (root) {
        root.removeEventListener('pointerdown', onPointerDown as EventListener)
        root.removeEventListener('click', onClick as EventListener)
      }
      for (const dispose of [...activeDisposers])
        dispose()
      activeDisposers.clear()
      root = null
      mounted = false
    },
  }
}
