import { describe, expect, it } from 'vitest'
import { getAverageConsumption, getConsumptionSegments } from '@/features/fuel/model/fuel-stats.ts'
import { charge, refuel } from '../../../factories/fuel.ts'

describe('getConsumptionSegments', () => {
  it('builds a segment between two consecutive full tanks', () => {
    const logs = [
      refuel({ odometer: 10000, liters: 45 }),
      refuel({ odometer: 10500, liters: 40, date: '2026-11-10' }),
    ]

    const [segment] = getConsumptionSegments(logs)

    expect(segment).toMatchObject({ liters: 40, distance: 500, consumption: 8 })
    expect(segment.log).toBe(logs[1])
  })

  it('adds partial refuels to the next full tank', () => {
    const segments = getConsumptionSegments([
      refuel({ odometer: 10000 }),
      refuel({ odometer: 10200, liters: 10, isFullTank: false, date: '2026-11-05' }),
      refuel({ odometer: 10600, liters: 38, date: '2026-11-12' }),
    ])

    expect(segments).toHaveLength(1)
    expect(segments[0]).toMatchObject({ liters: 48, distance: 600, consumption: 8 })
  })

  it('ignores refuels before the first full tank', () => {
    const segments = getConsumptionSegments([
      refuel({ odometer: 9800, liters: 20, isFullTank: false }),
      refuel({ odometer: 10000 }),
      refuel({ odometer: 10400, liters: 32, date: '2026-11-08' }),
    ])

    expect(segments).toHaveLength(1)
    expect(segments[0].consumption).toBe(8)
  })

  it('sorts unordered records by odometer', () => {
    const segments = getConsumptionSegments([
      refuel({ odometer: 11000, liters: 35, date: '2026-11-20' }),
      refuel({ odometer: 10000 }),
      refuel({ odometer: 10500, liters: 40, date: '2026-11-10' }),
    ])

    expect(segments[0].consumption).toBeCloseTo(8)
    expect(segments[1].consumption).toBeCloseTo(7)
  })

  it('skips a zero distance between two records with the same odometer', () => {
    const segments = getConsumptionSegments([
      refuel({ odometer: 10000 }),
      refuel({ odometer: 10000, liters: 2 }),
      refuel({ odometer: 10500, liters: 40, date: '2026-11-10' }),
    ])

    expect(segments).toHaveLength(1)
    expect(segments[0]).toMatchObject({ distance: 500, consumption: 8 })
    segments.forEach((segment) => expect(Number.isFinite(segment.consumption)).toBe(true))
  })

  it('keeps cars and fuel types apart', () => {
    const segments = getConsumptionSegments([
      refuel({ carId: 'car-1', odometer: 10000 }),
      refuel({ carId: 'car-3', odometer: 50000 }),
      refuel({ carId: 'car-1', odometer: 10500, liters: 40, date: '2026-11-10' }),
      refuel({ carId: 'car-3', fuel: 'lpg', odometer: 50000 }),
      refuel({ carId: 'car-3', fuel: 'lpg', odometer: 50300, liters: 36, date: '2026-11-11' }),
      refuel({ carId: 'car-3', odometer: 50600, liters: 6, date: '2026-11-12' }),
    ])

    expect(
      segments.map((segment) => [segment.log.carId, segment.log.fuel, segment.consumption]),
    ).toEqual([
      ['car-1', 'gasoline', 8],
      ['car-3', 'lpg', 12],
      ['car-3', 'gasoline', 1],
    ])
  })

  it('ignores charging sessions', () => {
    expect(getConsumptionSegments([charge(), charge({ odometer: 20300 })])).toEqual([])
  })
})

describe('getAverageConsumption', () => {
  it('weights segments by distance', () => {
    const average = getAverageConsumption([
      refuel({ odometer: 10000 }),
      refuel({ odometer: 10100, liters: 10, date: '2026-11-03' }),
      refuel({ odometer: 10500, liters: 24, date: '2026-11-10' }),
    ])

    expect(average).toBeCloseTo(6.8)
  })

  it('returns null without enough data', () => {
    expect(getAverageConsumption([])).toBeNull()
    expect(getAverageConsumption([refuel()])).toBeNull()
    expect(
      getAverageConsumption([refuel(), refuel({ isFullTank: false, odometer: 10300 })]),
    ).toBeNull()
    expect(getAverageConsumption([refuel(), refuel()])).toBeNull()
  })
})
