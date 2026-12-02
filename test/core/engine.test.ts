import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRippleEngine } from '../../src/core/engine'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createRippleEngine', () => {
  it('can mount and destroy repeatedly without duplicating listeners', () => {
    const engine = createRippleEngine()
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')

    engine.mount(document)
    engine.mount(document)
    expect(add.mock.calls.filter(([name]) => name === 'pointerdown')).toHaveLength(1)

    engine.destroy()
    engine.destroy()
    expect(remove.mock.calls.filter(([name]) => name === 'pointerdown')).toHaveLength(1)
  })

  it('is safe to call mount without DOM globals in an SSR process', () => {
    vi.stubGlobal('document', undefined)
    vi.stubGlobal('window', undefined)

    expect(() => createRippleEngine().mount()).not.toThrow()
  })

  it('allows updating options without recreating the engine', () => {
    const engine = createRippleEngine({ enabled: true })
    expect(() => engine.update({ enabled: false, duration: 250 })).not.toThrow()
    engine.destroy()
  })
})
