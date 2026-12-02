import { describe, expect, it } from 'vitest'
import { defaultOptions } from '../../src/core/defaults'
import { resolveRippleTarget } from '../../src/core/target-resolver'

function eventFor(target: Element, path: EventTarget[] = [target, target.parentElement, document.body, document].filter(Boolean) as EventTarget[]): Event {
  return { target, composedPath: () => path } as unknown as Event
}

describe('resolveRippleTarget', () => {
  it('resolves a nested child to its interactive button', () => {
    const button = document.createElement('button')
    const icon = document.createElement('span')
    button.append(icon)
    document.body.append(button)

    expect(resolveRippleTarget(eventFor(icon), defaultOptions)).toBe(button)
    button.remove()
  })

  it('does not resolve disabled controls or controls disabled by a fieldset', () => {
    const disabled = document.createElement('button')
    disabled.disabled = true
    const fieldset = document.createElement('fieldset')
    fieldset.disabled = true
    const nested = document.createElement('button')
    fieldset.append(nested)
    document.body.append(disabled, fieldset)

    expect(resolveRippleTarget(eventFor(disabled), defaultOptions)).toBeNull()
    expect(resolveRippleTarget(eventFor(nested), defaultOptions)).toBeNull()

    disabled.remove()
    fieldset.remove()
  })

  it('does not resolve explicitly opted-out targets or inner regions', () => {
    const optedOut = document.createElement('button')
    optedOut.setAttribute('data-ripple', 'false')
    const button = document.createElement('button')
    const ignoredIcon = document.createElement('span')
    ignoredIcon.setAttribute('data-ripple-ignore', '')
    button.append(ignoredIcon)
    document.body.append(optedOut, button)

    expect(resolveRippleTarget(eventFor(optedOut), defaultOptions)).toBeNull()
    expect(resolveRippleTarget(eventFor(ignoredIcon), defaultOptions)).toBeNull()

    optedOut.remove()
    button.remove()
  })

  it('does not throw when a consumer supplies an invalid selector', () => {
    const button = document.createElement('button')
    expect(resolveRippleTarget(eventFor(button), { ...defaultOptions, selector: '[' })).toBeNull()
  })
})
