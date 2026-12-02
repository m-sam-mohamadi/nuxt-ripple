import { animateRipple } from './animation'
import { registerRipple, unregisterRipple } from './cleanup'
import { getElementGeometry, getRippleMetrics } from './geometry'
import { trackRipplePosition } from './viewport-tracker'
import type { Point, RippleOptions } from './types'

const HOST_ATTRIBUTE = 'data-nuxt-ripple-host'

function isReducedMotion(target: HTMLElement, options: RippleOptions): boolean {
  const view = target.ownerDocument.defaultView
  return options.respectReducedMotion
    && Boolean(view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

function isEligible(element: HTMLElement, style: CSSStyleDeclaration, rect: DOMRect): boolean {
  if (!element.isConnected || element.matches(':disabled')
    || element.getAttribute('aria-disabled') === 'true'
    || element.closest('[inert], [aria-disabled="true"]'))
    return false

  return style.display !== 'none'
    && style.visibility !== 'hidden'
    && rect.width > 0
    && rect.height > 0
}

export function createRipple(
  target: HTMLElement,
  clientPoint: Point,
  options: RippleOptions,
  onDispose?: () => void,
): (() => void) | null {
  const doc = target.ownerDocument
  const view = doc.defaultView
  if (!view || !options.enabled || isReducedMotion(target, options))
    return null

  const rect = target.getBoundingClientRect()
  const computed = view.getComputedStyle(target)
  if (!isEligible(target, computed, rect))
    return null

  const geometry = getElementGeometry(target, rect, computed)
  const elementCentered = options.centered || target.hasAttribute('data-ripple-centered')
  const configuredColor = target.getAttribute('data-ripple-color') || options.color
  const color = configuredColor === 'currentColor' ? computed.color : configuredColor
  const localPoint = elementCentered
    ? { x: geometry.width / 2, y: geometry.height / 2 }
    : { x: clientPoint.x - geometry.x, y: clientPoint.y - geometry.y }
  const metrics = getRippleMetrics(geometry, localPoint)

  const host = doc.createElement('span')
  host.setAttribute(HOST_ATTRIBUTE, '')
  host.setAttribute('aria-hidden', 'true')
  Object.assign(host.style, {
    position: 'fixed',
    left: `${geometry.x}px`,
    top: `${geometry.y}px`,
    width: `${geometry.width}px`,
    height: `${geometry.height}px`,
    borderRadius: geometry.radius,
    overflow: 'hidden',
    pointerEvents: 'none',
    // A portal-level stacking value keeps the effect visible inside common
    // component-library overlays (dialogs, drawers, and menus). The host is
    // clipped to the control bounds and never intercepts pointer input.
    zIndex: '2147483647',
    contain: 'strict',
  })

  const ripple = doc.createElement('span')
  Object.assign(ripple.style, {
    position: 'absolute',
    left: `${metrics.x}px`,
    top: `${metrics.y}px`,
    width: `${metrics.diameter}px`,
    height: `${metrics.diameter}px`,
    borderRadius: '50%',
    background: color,
    opacity: String(options.opacity),
    transform: 'translate(-50%, -50%) scale(0)',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  })

  host.append(ripple)
  // Native modal dialogs live in the browser top layer. Keep their ripples
  // inside the same top-layer subtree. Otherwise use the document element so
  // a transform on <body> cannot become the fixed-position containing block.
  const topLayerDialog = target.closest('dialog[open]')
  ;(topLayerDialog || doc.documentElement || doc.body).append(host)

  const untrack = trackRipplePosition(target, host)
  let animation = animateRipple(ripple, options)
  let disposed = false

  const dispose = () => {
    if (disposed)
      return
    disposed = true
    animation.cancel()
    untrack()
    host.remove()
    unregisterRipple(target, host)
    onDispose?.()
  }

  registerRipple(target, host, options.maxRipples, dispose)
  animation.finished.catch(() => undefined).finally(dispose)

  return dispose
}
