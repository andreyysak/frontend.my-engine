import { describe, expect, it } from 'vitest'
import {
  KM_PER_MILE,
  LITERS_PER_GALLON,
  getConsumptionUnit,
  toConsumption,
  toDistance,
  toPricePerVolume,
  toVolume,
} from '@shared/utils/units.ts'

describe('unit converters', () => {
  it('keeps kilometres and litres as they are', () => {
    expect(toDistance(123, 'km')).toBe(123)
    expect(toVolume(40, 'l')).toBe(40)
    expect(toPricePerVolume(55, 'l')).toBe(55)
  })

  it('converts kilometres to miles and litres to gallons', () => {
    expect(toDistance(KM_PER_MILE, 'mi')).toBeCloseTo(1)
    expect(toVolume(LITERS_PER_GALLON, 'gal')).toBeCloseTo(1)
  })

  it('scales the price per litre to the price per gallon', () => {
    expect(toPricePerVolume(1, 'gal')).toBeCloseTo(LITERS_PER_GALLON)
  })

  it('keeps zero and negative values consistent', () => {
    expect(toDistance(0, 'mi')).toBe(0)
    expect(toDistance(-KM_PER_MILE, 'mi')).toBeCloseTo(-1)
  })
})

describe('toConsumption', () => {
  it('returns L/100 km unchanged for metric units', () => {
    expect(toConsumption(7.5, 'km', 'l')).toBe(7.5)
  })

  it('converts L/100 km to mpg', () => {
    expect(toConsumption(8, 'mi', 'gal')).toBeCloseTo(29.4, 1)
    expect(toConsumption(4.7, 'mi', 'gal')).toBeCloseTo(50, 0)
  })

  it('converts to volume per 100 miles and gallons per 100 km', () => {
    expect(toConsumption(10, 'mi', 'l')).toBeCloseTo(16.09, 2)
    expect(toConsumption(10, 'km', 'gal')).toBeCloseTo(2.64, 2)
  })

  it('returns zero for zero or negative consumption', () => {
    expect(toConsumption(0, 'mi', 'gal')).toBe(0)
    expect(toConsumption(-3, 'km', 'l')).toBe(0)
  })
})

describe('getConsumptionUnit', () => {
  it('names every unit combination', () => {
    expect(getConsumptionUnit('km', 'l')).toBe('L/100 km')
    expect(getConsumptionUnit('mi', 'l')).toBe('L/100 mi')
    expect(getConsumptionUnit('km', 'gal')).toBe('gal/100 km')
    expect(getConsumptionUnit('mi', 'gal')).toBe('mpg')
  })
})
