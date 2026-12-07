import { describe, expect, it } from 'vitest'
import { createFuelForm, validateFuelForm } from '@/features/fuel/model/fuel-form.ts'
import type { FuelFormValues } from '@/features/fuel/model/fuel-form.ts'

const context = { today: '2026-12-07', minOdometer: 84000 }

const values = (overrides: Partial<FuelFormValues> = {}): FuelFormValues => ({
  ...createFuelForm('2026-12-07'),
  carId: 'car-1',
  fuel: 'gasoline',
  amount: '40',
  unitPrice: '54.9',
  odometer: '84200',
  ...overrides,
})

const errorsOf = (overrides: Partial<FuelFormValues>) =>
  validateFuelForm(values(overrides), context)

describe('validateFuelForm', () => {
  it('accepts a valid refuel', () => {
    expect(errorsOf({})).toEqual({})
  })

  it('requires a car, fuel, date, amount, price and odometer', () => {
    expect(
      errorsOf({ carId: '', fuel: '', date: '', amount: '', unitPrice: '', odometer: '' }),
    ).toEqual({
      carId: 'Choose a car',
      fuel: 'Choose a fuel',
      date: 'Date is required',
      amount: 'Liters is required',
      unitPrice: 'Price is required',
      odometer: 'Odometer is required',
    })
  })

  it('does not ask for a fuel type when charging', () => {
    const errors = errorsOf({ kind: 'charge', fuel: '', amount: '0' })

    expect(errors.fuel).toBeUndefined()
    expect(errors.amount).toBe('kWh must be greater than 0')
  })

  it('rejects zero and negative amounts and prices', () => {
    expect(errorsOf({ amount: '0' }).amount).toBe('Liters must be greater than 0')
    expect(errorsOf({ unitPrice: '-1' }).unitPrice).toBe('Price must be greater than 0')
    expect(errorsOf({ amount: '0.01' }).amount).toBeUndefined()
  })

  it('rejects dates in the future, allows today', () => {
    expect(errorsOf({ date: '2026-12-07' }).date).toBeUndefined()
    expect(errorsOf({ date: '2026-12-08' }).date).toBe('Date cannot be in the future')
  })

  it('does not allow the odometer below the previous record', () => {
    expect(errorsOf({ odometer: '84000' }).odometer).toBeUndefined()
    expect(errorsOf({ odometer: '83999' }).odometer).toBe(
      'Odometer cannot be less than the previous record (84 000 km)',
    )
    expect(errorsOf({ odometer: '84000.5' }).odometer).toBe(
      'Odometer must be a whole number of 0 or more',
    )
  })

  it('checks an entered total only', () => {
    expect(errorsOf({ total: '' }).total).toBeUndefined()
    expect(errorsOf({ total: '0' }).total).toBe('Total must be greater than 0')
  })
})
