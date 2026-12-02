import { afterEach, describe, expect, it, vi } from 'vitest'
import { trackRipplePosition } from '../../src/core/viewport-tracker'

describe('trackRipplePosition', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps the ripple host aligned when the target moves during document or nested scrolling', () => {
    let scheduled: FrameRequestCallback | undefined
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
      scheduled = callback
      return 7
    })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined)

    const target = document.createElement('button')
    const host = document.createElement('span')
    document.body.append(target, host)

    let left = 20
    let top = 30
    vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => ({
      x: left,
      y: top,
      left,
      top,
      right: left + 100,
      bottom: top + 40,
      width: 100,
      height: 40,
      toJSON: () => ({}),
    }) as DOMRect)

    const untrack = trackRipplePosition(target, host)
    left = 4
    top = 9
    document.dispatchEvent(new Event('scroll'))
    scheduled?.(0)

    // Viewport scrolling targets Window rather than Document.
    left = 2
    top = 5
    window.dispatchEvent(new Event('scroll'))
    scheduled?.(0)

    expect(host.style.left).toBe('2px')
    expect(host.style.top).toBe('5px')

    untrack()
    target.remove()
    host.remove()
  })

  it('removes its shared scroll listener after the final ripple is untracked', () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const target = document.createElement('button')
    const host = document.createElement('span')
    document.body.append(target, host)

    const untrack = trackRipplePosition(target, host)
    expect(add.mock.calls.some(([name, , capture]) => name === 'scroll' && (capture === true || (typeof capture === 'object' && capture.capture === true)))).toBe(true)
    untrack()
    expect(remove.mock.calls.some(([name, , capture]) => name === 'scroll' && capture === true)).toBe(true)

    target.remove()
    host.remove()
  })
})
