import { describe, expect, it } from 'vitest'
import { EMPTY_CAR_FORM } from '@/features/garage/model/car-form.ts'
import type { CarFormValues } from '@/features/garage/model/car-form.ts'
import { isCarFormValid, validateCarForm } from '@/features/garage/model/validate-car-form.ts'

const YEAR = 2026

const values = (overrides: Partial<CarFormValues> = {}): CarFormValues => ({
  ...EMPTY_CAR_FORM,
  brand: 'Toyota',
  model: 'Camry',
  year: '2018',
  mileage: '84200',
  ...overrides,
})

const errorsOf = (overrides: Partial<CarFormValues>) => validateCarForm(values(overrides), YEAR)

describe('validateCarForm', () => {
  it('accepts a minimal valid car', () => {
    const errors = validateCarForm(values(), YEAR)

    expect(errors).toEqual({})
    expect(isCarFormValid(errors)).toBe(true)
  })

  it('requires brand, model, year and mileage', () => {
    expect(validateCarForm(EMPTY_CAR_FORM, YEAR)).toEqual({
      brand: 'Brand is required',
      model: 'Model is required',
      year: 'Year is required',
      mileage: 'Mileage is required',
    })
    expect(errorsOf({ brand: '   ' }).brand).toBe('Brand is required')
  })

  it('limits the name length', () => {
    expect(errorsOf({ model: 'x'.repeat(40) }).model).toBeUndefined()
    expect(errorsOf({ model: 'x'.repeat(41) }).model).toBe('Model must be at most 40 characters')
  })

  it.each([
    ['1900', undefined],
    ['2026', undefined],
    ['1899', 'Year must be between 1900 and 2026'],
    ['2027', 'Year must be between 1900 and 2026'],
    ['2018.5', 'Year must be between 1900 and 2026'],
    ['abc', 'Year must be between 1900 and 2026'],
  ])('year %s', (year, message) => {
    expect(errorsOf({ year }).year).toBe(message)
  })

  it.each([
    ['0', undefined],
    ['2000000', undefined],
    ['-1', 'Mileage must be a whole number of 0 or more'],
    ['10.5', 'Mileage must be a whole number of 0 or more'],
    ['2000001', 'Mileage must be at most 2 000 000 km'],
  ])('mileage %s', (mileage, message) => {
    expect(errorsOf({ mileage }).mileage).toBe(message)
  })

  it('checks optional specs only when filled', () => {
    expect(errorsOf({ power: '' }).power).toBeUndefined()
    expect(errorsOf({ power: '0' }).power).toBe('Power must be greater than 0')
    expect(errorsOf({ power: '2001' }).power).toBe('Power must be at most 2 000')
    expect(errorsOf({ volume: '25' }).volume).toBe('Engine volume must be at most 20')
  })

  it('checks only the specs of the chosen powertrain', () => {
    expect(errorsOf({ powertrain: 'electric', volume: '-1' }).volume).toBeUndefined()
    expect(
      errorsOf({ powertrain: 'gasoline', batteryCapacity: '-1' }).batteryCapacity,
    ).toBeUndefined()
    expect(errorsOf({ powertrain: 'phev', volume: '-1', batteryRange: '0' })).toMatchObject({
      volume: 'Engine volume must be greater than 0',
      batteryRange: 'Electric range must be greater than 0',
    })
  })

  it('checks the VIN format', () => {
    const message = 'VIN must be 17 letters and digits without I, O and Q'

    expect(errorsOf({ vin: '' }).vin).toBeUndefined()
    expect(errorsOf({ vin: 'jtnb11hk003012345' }).vin).toBeUndefined()
    expect(errorsOf({ vin: 'JTNB11HK00301234' }).vin).toBe(message)
    expect(errorsOf({ vin: 'JTNB11HK0030123I5' }).vin).toBe(message)
    expect(errorsOf({ vin: 'JTNB11HK0030123O5' }).vin).toBe(message)
    expect(errorsOf({ vin: 'JTNB11HK0030123Q5' }).vin).toBe(message)
  })
})
