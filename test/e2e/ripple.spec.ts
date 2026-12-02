import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('creates a ripple at the pointer position and copies computed border radius', async ({ page }) => {
  const button = page.getByTestId('asymmetric')
  const rect = await button.boundingBox()
  if (!rect)
    throw new Error('Target button has no layout box')

  await button.click({ position: { x: 8, y: 8 } })
  const host = page.locator('[data-nuxt-ripple-host]').last()
  await expect(host).toBeAttached()

  const actual = await host.evaluate((element) => ({
    left: Number.parseFloat((element as HTMLElement).style.left),
    top: Number.parseFloat((element as HTMLElement).style.top),
    radius: (element as HTMLElement).style.borderRadius,
  }))

  expect(actual.left).toBeCloseTo(rect.x, 0)
  expect(actual.top).toBeCloseTo(rect.y, 0)
  expect(actual.radius).toContain('24px')
  expect(actual.radius).toContain('4px')
})

test('keeps an active ripple aligned during nested scrolling', async ({ page }) => {
  const button = page.getByTestId('scroll-button')
  await button.click()
  const host = page.locator('[data-nuxt-ripple-host]').last()
  await expect(host).toBeAttached()

  await page.getByTestId('scroll-container').evaluate((element) => {
    element.scrollTop = 100
    element.dispatchEvent(new Event('scroll'))
  })
  await page.evaluate(() => new Promise(requestAnimationFrame))
  await page.evaluate(() => new Promise(requestAnimationFrame))

  const [hostTop, buttonTop] = await Promise.all([
    host.evaluate(element => Number.parseFloat((element as HTMLElement).style.top)),
    button.evaluate(element => element.getBoundingClientRect().top),
  ])
  expect(hostTop).toBeCloseTo(buttonTop, 0)
})

test('does not create ripples for disabled or opted-out controls', async ({ page }) => {
  await page.getByTestId('disabled').dispatchEvent('pointerdown', { button: 0, bubbles: true })
  await page.getByTestId('opt-out').dispatchEvent('pointerdown', { button: 0, bubbles: true })
  await expect(page.locator('[data-nuxt-ripple-host]')).toHaveCount(0)
})

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByTestId('rounded').click()
  await expect(page.locator('[data-nuxt-ripple-host]')).toHaveCount(0)
})

test('SSR route renders normally and no-SSR route initializes the module in the browser', async ({ page }) => {
  const ssrResponse = await page.request.get('/')
  expect(await ssrResponse.text()).toContain('data-testid="rounded"')

  const noSsrResponse = await page.request.get('/no-ssr')
  expect(await noSsrResponse.text()).not.toContain('data-testid="no-ssr-button"')

  await page.goto('/no-ssr')
  const button = page.getByTestId('no-ssr-button')
  await expect(button).toBeVisible()
  await button.click()
  await expect(page.locator('[data-nuxt-ripple-host]')).toBeAttached()
})

test('rapid interactions stay bounded and clean up after animation', async ({ page }) => {
  const button = page.getByTestId('rounded')
  for (let index = 0; index < 12; index++) {
    await button.dispatchEvent('pointerdown', {
      bubbles: true,
      button: 0,
      isPrimary: true,
      clientX: 10 + index,
      clientY: 10 + index,
    })
  }

  await expect(page.locator('[data-nuxt-ripple-host]')).toHaveCount(5)
  await page.waitForTimeout(850)
  await expect(page.locator('[data-nuxt-ripple-host]')).toHaveCount(0)
})


test('keyboard activation creates a centered ripple', async ({ page }) => {
  const button = page.getByTestId('rounded')
  await button.focus()
  await page.keyboard.press('Enter')
  const host = page.locator('[data-nuxt-ripple-host]').last()
  await expect(host).toBeAttached()
  const [hostPosition, buttonBox] = await Promise.all([
    host.evaluate(element => ({
      left: Number.parseFloat((element as HTMLElement).style.left),
      top: Number.parseFloat((element as HTMLElement).style.top),
    })),
    button.boundingBox(),
  ])
  expect(buttonBox).not.toBeNull()
  expect(hostPosition.left).toBeCloseTo(buttonBox!.x, 0)
  expect(hostPosition.top).toBeCloseTo(buttonBox!.y, 0)
})
