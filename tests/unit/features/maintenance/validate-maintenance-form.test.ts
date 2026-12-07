import { describe, expect, it } from 'vitest'
import {
  createMaintenanceForm,
  validateMaintenanceForm,
} from '@/features/maintenance/model/maintenance-form.ts'
import type { MaintenanceFormValues } from '@/features/maintenance/model/maintenance-form.ts'

const context = { today: '2026-12-07', minOdometer: 80000 }

const values = (overrides: Partial<MaintenanceFormValues> = {}): MaintenanceFormValues => ({
  ...createMaintenanceForm('car-1', '2026-12-01', 84200),
  type: 'oil_change',
  ...overrides,
})

const errorsOf = (overrides: Partial<MaintenanceFormValues>) =>
  validateMaintenanceForm(values(overrides), context)

describe('validateMaintenanceForm', () => {
  it('accepts a valid record', () => {
    expect(errorsOf({})).toEqual({})
  })

  it('requires a car, type, date and odometer', () => {
    expect(errorsOf({ carId: '', type: '', date: '', odometer: '' })).toEqual({
      carId: 'Choose a car',
      type: 'Choose what was done',
      date: 'Date is required',
      odometer: 'Odometer is required',
    })
  })

  it('rejects a future date', () => {
    expect(errorsOf({ date: '2026-12-08' }).date).toBe('Date cannot be in the future')
  })

  it('does not allow the odometer below the previous record', () => {
    expect(errorsOf({ odometer: '80000' }).odometer).toBeUndefined()
    expect(errorsOf({ odometer: '79999' }).odometer).toBe(
      'Odometer cannot be less than the previous record (80 000 km)',
    )
    expect(errorsOf({ odometer: '-5' }).odometer).toBe(
      'Odometer must be a whole number of 0 or more',
    )
  })

  it('allows a zero cost but not a negative one', () => {
    expect(errorsOf({ cost: '0' }).cost).toBeUndefined()
    expect(errorsOf({ cost: '-1' }).cost).toBe('Cost must be 0 or more')
  })

  it.each([
    ['intervalDistance', '300000', undefined],
    ['intervalDistance', '300001', 'Enter whole kilometres from 1 to 300 000'],
    ['intervalDistance', '0', 'Enter whole kilometres from 1 to 300 000'],
    ['intervalMonths', '120', undefined],
    ['intervalMonths', '1.5', 'Enter whole months from 1 to 120'],
    ['intervalMonths', '121', 'Enter whole months from 1 to 120'],
  ] as const)('%s = %s', (field, value, message) => {
    expect(errorsOf({ [field]: value })[field]).toBe(message)
  })

  it('limits the note length', () => {
    expect(errorsOf({ note: 'x'.repeat(200) }).note).toBeUndefined()
    expect(errorsOf({ note: 'x'.repeat(201) }).note).toBe('Note must be at most 200 characters')
  })
})
