import { describe, expect, it } from 'vitest'
import {
  applyFuelFieldChange,
  createFuelForm,
  getTotal,
  toFuelLogPayload,
} from '@/features/fuel/model/fuel-form.ts'
import type { FuelFormValues } from '@/features/fuel/model/fuel-form.ts'
import { getAveragePricePerLiter, getMonthCost } from '@/features/fuel/model/fuel-stats.ts'
import { charge, refuel } from '../../../factories/fuel.ts'

const form = (overrides: Partial<FuelFormValues> = {}): FuelFormValues => ({
  ...createFuelForm('2026-12-07'),
  carId: 'car-1',
  fuel: 'gasoline',
  odometer: '10000',
  ...overrides,
})

describe('applyFuelFieldChange', () => {
  it('calculates the total from the amount and price', () => {
    const withAmount = applyFuelFieldChange(form(), 'amount', '40')
    const result = applyFuelFieldChange(withAmount, 'unitPrice', '54.9')

    expect(result.total).toBe('2196')
  })

  it('rounds the total to cents without float noise', () => {
    const result = applyFuelFieldChange(form({ amount: '0.1' }), 'unitPrice', '3')

    expect(result.total).toBe('0.3')
  })

  it('recalculates the price from an entered total', () => {
    const result = applyFuelFieldChange(form({ amount: '40', unitPrice: '50' }), 'total', '2100')

    expect(result.unitPrice).toBe('52.5')
    expect(result.amount).toBe('40')
  })

  it('recalculates the amount when only the price is known', () => {
    const result = applyFuelFieldChange(form({ unitPrice: '50' }), 'total', '1000')

    expect(result.amount).toBe('20')
  })

  it('leaves other fields alone for invalid input', () => {
    const start = form({ amount: '40', unitPrice: '50', total: '2000' })

    expect(applyFuelFieldChange(start, 'amount', '-5').total).toBe('2000')
    expect(applyFuelFieldChange(start, 'total', '0').unitPrice).toBe('50')
    expect(applyFuelFieldChange(form(), 'total', '500')).toMatchObject({
      amount: '',
      unitPrice: '',
    })
  })
})

describe('getTotal', () => {
  it('prefers an entered total', () => {
    expect(getTotal(form({ amount: '40', unitPrice: '50', total: '1999.999' }))).toBe(2000)
  })

  it('calculates the total from the amount and price', () => {
    expect(getTotal(form({ amount: '33.33', unitPrice: '3' }))).toBe(99.99)
  })

  it('returns null without enough data', () => {
    expect(getTotal(form())).toBeNull()
    expect(getTotal(form({ amount: '40' }))).toBeNull()
  })

  it('is stored as the record total cost', () => {
    const payload = toFuelLogPayload(form({ amount: '40', unitPrice: '54.9' }))

    expect(payload).toMatchObject({
      kind: 'refuel',
      liters: 40,
      pricePerLiter: 54.9,
      totalCost: 2196,
    })
  })
})

describe('getMonthCost', () => {
  it('sums records of the current month only', () => {
    const logs = [
      refuel({ date: '2026-12-01', totalCost: 1000 }),
      charge({ date: '2026-12-05', totalCost: 150 }),
      refuel({ date: '2026-11-30', totalCost: 2000 }),
      refuel({ date: '2025-12-10', totalCost: 3000 }),
    ]

    expect(getMonthCost(logs, '2026-12-07')).toBe(1150)
  })

  it('does not accumulate float errors', () => {
    const logs = [
      refuel({ date: '2026-12-01', totalCost: 0.1 }),
      refuel({ date: '2026-12-02', totalCost: 0.2 }),
    ]

    expect(getMonthCost(logs, '2026-12-07')).toBe(0.3)
  })

  it('returns zero for an empty list', () => {
    expect(getMonthCost([], '2026-12-07')).toBe(0)
  })
})

describe('getAveragePricePerLiter', () => {
  it('weights the price by liters', () => {
    const logs = [
      refuel({ liters: 10, pricePerLiter: 40 }),
      refuel({ liters: 30, pricePerLiter: 60 }),
    ]

    expect(getAveragePricePerLiter(logs)).toBe(55)
  })

  it('ignores charging sessions', () => {
    expect(getAveragePricePerLiter([refuel({ pricePerLiter: 50 }), charge()])).toBe(50)
  })

  it('returns null without refuels', () => {
    expect(getAveragePricePerLiter([])).toBeNull()
    expect(getAveragePricePerLiter([charge()])).toBeNull()
  })
})
