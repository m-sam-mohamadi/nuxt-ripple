import { expect, test } from '@playwright/test'

test('delegated listener count stays constant as the number of buttons grows', async ({ page }) => {
  await page.addInitScript(() => {
    const original = EventTarget.prototype.addEventListener
    const counts: Record<string, number> = {}
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (this === document && (type === 'pointerdown' || type === 'click'))
        counts[type] = (counts[type] || 0) + 1
      return original.call(this, type, listener, options)
    }
    Object.defineProperty(window, '__rippleListenerCounts', { value: counts })
  })

  await page.goto('/')
  await page.waitForFunction(() => Boolean((window as any).__rippleListenerCounts?.pointerdown))
  const before = await page.evaluate(() => ({
    ...(window as any).__rippleListenerCounts,
  }))

  await page.evaluate(() => {
    const fragment = document.createDocumentFragment()
    for (let index = 0; index < 1000; index++) {
      const button = document.createElement('button')
      button.textContent = `Generated ${index}`
      fragment.append(button)
    }
    document.body.append(fragment)
  })

  const after = await page.evaluate(() => ({
    ...(window as any).__rippleListenerCounts,
  }))
  expect(after.pointerdown - before.pointerdown).toBe(0)
  expect(after.click - before.click).toBe(0)
  expect(before.pointerdown).toBeGreaterThanOrEqual(1)
  expect(before.click).toBeGreaterThanOrEqual(1)
})
