import { describe, expect, it } from 'vitest'
import { getRippleMetrics } from '../../src/core/geometry'

describe('getRippleMetrics', () => {
  it('creates a diameter that reaches the farthest corner', () => {
    const result = getRippleMetrics({ width: 100, height: 40 }, { x: 50, y: 20 })
    expect(result.x).toBe(50)
    expect(result.y).toBe(20)
    expect(result.diameter).toBe(Math.ceil(Math.hypot(50, 20) * 2))
  })

  it('clamps pointer coordinates to the target bounds', () => {
    const result = getRippleMetrics({ width: 100, height: 40 }, { x: -10, y: 80 })
    expect(result.x).toBe(0)
    expect(result.y).toBe(40)
  })
})
