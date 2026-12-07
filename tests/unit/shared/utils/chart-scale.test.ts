import { describe, expect, it } from 'vitest'
import { getNiceStep, getValueScale } from '@shared/utils/chart-scale.ts'

describe('getNiceStep', () => {
  it('picks 1, 2, 2.5, 5 or 10 times a power of ten', () => {
    expect(getNiceStep(100, 4)).toBe(25)
    expect(getNiceStep(9, 4)).toBe(2.5)
    expect(getNiceStep(3200, 4)).toBe(1000)
  })

  it('returns 1 for an empty range', () => {
    expect(getNiceStep(0, 4)).toBe(1)
    expect(getNiceStep(-5, 4)).toBe(1)
  })
})

describe('getValueScale', () => {
  it('covers all values with evenly spaced ticks', () => {
    const scale = getValueScale([52.4, 54.9, 57.1], 4)

    expect(scale.min).toBeLessThanOrEqual(52.4)
    expect(scale.max).toBeGreaterThanOrEqual(57.1)
    expect(scale.ticks).toHaveLength(5)
    expect(scale.ticks[0]).toBe(scale.max)
    expect(scale.ticks[4]).toBe(scale.min)
  })

  it('does not start from zero unless asked', () => {
    expect(getValueScale([50, 60], 4).min).toBeGreaterThan(0)
    expect(getValueScale([50, 60], 4, true).min).toBe(0)
  })

  it('centres a single value', () => {
    const scale = getValueScale([10], 4)
    expect(scale.min).toBeLessThan(10)
    expect(scale.max).toBeGreaterThan(10)
  })

  it('returns no ticks without values', () => {
    expect(getValueScale([], 4)).toEqual({ min: 0, max: 4, ticks: [] })
  })
})
