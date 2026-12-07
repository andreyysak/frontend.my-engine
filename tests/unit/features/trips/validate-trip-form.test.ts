import { describe, expect, it } from 'vitest'
import {
  createTripForm,
  getDurationMinutes,
  toTripPayload,
  validateTripForm,
} from '@/features/trips/model/trip-form.ts'
import type { TripFormValues } from '@/features/trips/model/trip-form.ts'

const context = { today: '2026-12-07' }

const values = (overrides: Partial<TripFormValues> = {}): TripFormValues => ({
  ...createTripForm('car-1', '2026-12-05'),
  from: 'Kyiv',
  to: 'Lviv',
  distance: '540',
  ...overrides,
})

const errorsOf = (overrides: Partial<TripFormValues>) =>
  validateTripForm(values(overrides), context)

describe('validateTripForm', () => {
  it('accepts a valid trip', () => {
    expect(errorsOf({})).toEqual({})
  })

  it('requires a car, date, route and distance', () => {
    expect(errorsOf({ carId: '', date: '', from: ' ', to: '', distance: '' })).toEqual({
      carId: 'Choose a car',
      date: 'Date is required',
      from: 'Where did the trip start?',
      to: 'Where did the trip end?',
      distance: 'Distance is required',
    })
  })

  it('rejects a future date', () => {
    expect(errorsOf({ date: '2026-12-08' }).date).toBe('Date cannot be in the future')
  })

  it.each([
    ['0.1', undefined],
    ['5000', undefined],
    ['0', 'Distance must be greater than 0'],
    ['-3', 'Distance must be greater than 0'],
    ['5001', 'Distance must be at most 5 000 km'],
  ])('distance %s', (distance, message) => {
    expect(errorsOf({ distance }).distance).toBe(message)
  })

  it('checks the optional duration parts', () => {
    expect(errorsOf({ hours: '99', minutes: '59' })).toEqual({})
    expect(errorsOf({ hours: '100' }).hours).toBe('Hours must be a whole number from 0 to 99')
    expect(errorsOf({ minutes: '60' }).minutes).toBe('Minutes must be a whole number from 0 to 59')
    expect(errorsOf({ minutes: '1.5' }).minutes).toBe('Minutes must be a whole number from 0 to 59')
  })

  it('checks the optional odometer', () => {
    expect(errorsOf({ odometer: '' }).odometer).toBeUndefined()
    expect(errorsOf({ odometer: '-1' }).odometer).toBe(
      'Odometer must be a whole number of 0 or more',
    )
  })

  it('limits the note length', () => {
    expect(errorsOf({ note: 'x'.repeat(201) }).note).toBe('Note must be at most 200 characters')
  })
})

describe('trip payload', () => {
  it('combines hours and minutes', () => {
    expect(getDurationMinutes(values({ hours: '2', minutes: '15' }))).toBe(135)
    expect(getDurationMinutes(values({ minutes: '45' }))).toBe(45)
    expect(getDurationMinutes(values())).toBeUndefined()
    expect(getDurationMinutes(values({ hours: '0', minutes: '0' }))).toBeUndefined()
  })

  it('falls back to the car mileage without an odometer', () => {
    expect(toTripPayload(values(), { fallbackOdometer: 84200 }).odometer).toBe(84200)
    expect(toTripPayload(values({ odometer: '90000' }), { fallbackOdometer: 84200 }).odometer).toBe(
      90000,
    )
  })
})
