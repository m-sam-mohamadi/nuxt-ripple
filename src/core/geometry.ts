import type { ElementGeometry, Point } from './types'

function readRadius(style: CSSStyleDeclaration): string {
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].join(' ')
}

export function getElementGeometry(
  element: HTMLElement,
  rect?: DOMRect,
  computedStyle?: CSSStyleDeclaration,
): ElementGeometry {
  const bounds = rect ?? element.getBoundingClientRect()
  const view = element.ownerDocument.defaultView
  const style = computedStyle ?? view?.getComputedStyle(element)

  return {
    width: bounds.width,
    height: bounds.height,
    x: bounds.left,
    y: bounds.top,
    radius: style ? readRadius(style) : '0px',
  }
}

export function getRippleMetrics(
  geometry: Pick<ElementGeometry, 'width' | 'height'>,
  point: Point,
): { x: number, y: number, diameter: number } {
  const x = Math.max(0, Math.min(point.x, geometry.width))
  const y = Math.max(0, Math.min(point.y, geometry.height))
  const farthestX = Math.max(x, geometry.width - x)
  const farthestY = Math.max(y, geometry.height - y)
  const diameter = Math.ceil(Math.hypot(farthestX, farthestY) * 2)

  return { x, y, diameter }
}
