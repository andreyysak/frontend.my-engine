import type { ChargeLog, RefuelLog } from '@shared/types'

let sequence = 0

export const refuel = (overrides: Partial<RefuelLog> = {}): RefuelLog => {
  sequence += 1
  const liters = overrides.liters ?? 40
  const pricePerLiter = overrides.pricePerLiter ?? 50
  return {
    id: `refuel-${sequence}`,
    carId: 'car-1',
    kind: 'refuel',
    fuel: 'gasoline',
    date: '2026-11-01',
    odometer: 10000,
    liters,
    pricePerLiter,
    totalCost: liters * pricePerLiter,
    isFullTank: true,
    ...overrides,
  }
}

export const charge = (overrides: Partial<ChargeLog> = {}): ChargeLog => {
  sequence += 1
  const kwh = overrides.kwh ?? 30
  const pricePerKwh = overrides.pricePerKwh ?? 5
  return {
    id: `charge-${sequence}`,
    carId: 'car-2',
    kind: 'charge',
    date: '2026-11-01',
    odometer: 20000,
    kwh,
    pricePerKwh,
    totalCost: kwh * pricePerKwh,
    ...overrides,
  }
}
