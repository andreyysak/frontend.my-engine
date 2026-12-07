import type { Maintenance, MaintenanceType, Reminder } from '@shared/types'

let sequence = 0

export const reminder = (overrides: Partial<Reminder> = {}): Reminder => {
  sequence += 1
  return {
    id: `reminder-${sequence}`,
    carId: 'car-1',
    type: 'oil_change',
    enabled: true,
    interval: { distance: 10000, months: 12 },
    notifyBefore: { distance: 1000, days: 30 },
    ...overrides,
  }
}

export const service = (
  overrides: Partial<Maintenance> = {},
  types: MaintenanceType[] = ['oil_change'],
): Maintenance => {
  sequence += 1
  return {
    id: `maintenance-${sequence}`,
    carId: 'car-1',
    date: '2026-01-15',
    odometer: 50000,
    items: types.map((type) => ({ type })),
    ...overrides,
  }
}
