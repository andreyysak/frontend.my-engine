import type { Trip } from '@shared/types'

export interface TripFormValues {
  carId: string
  date: string
  from: string
  to: string
  distance: string
  hours: string
  minutes: string
  odometer: string
  note: string
}

export type TripFormField = keyof TripFormValues

export type TripFormErrors = Partial<Record<TripFormField, string>>

export interface TripFormContext {
  today: string
  fallbackOdometer: number
}

export const MAX_TRIP_NOTE_LENGTH = 200
export const MAX_TRIP_DISTANCE = 5000

const isBlank = (value: string) => value.trim() === ''

const isWholeInRange = (value: string, min: number, max: number) => {
  const number = Number(value)
  return Number.isInteger(number) && number >= min && number <= max
}

export const createTripForm = (carId: string, today: string): TripFormValues => ({
  carId,
  date: today,
  from: '',
  to: '',
  distance: '',
  hours: '',
  minutes: '',
  odometer: '',
  note: '',
})

export const getDurationMinutes = (values: TripFormValues) => {
  if (isBlank(values.hours) && isBlank(values.minutes)) return undefined
  const total = Number(values.hours || 0) * 60 + Number(values.minutes || 0)
  return total > 0 ? total : undefined
}

export const validateTripForm = (
  values: TripFormValues,
  { today }: Pick<TripFormContext, 'today'>,
): TripFormErrors => {
  const errors: TripFormErrors = {}

  if (!values.carId) errors.carId = 'Choose a car'

  if (isBlank(values.date)) errors.date = 'Date is required'
  else if (values.date > today) errors.date = 'Date cannot be in the future'

  if (isBlank(values.from)) errors.from = 'Where did the trip start?'
  if (isBlank(values.to)) errors.to = 'Where did the trip end?'

  const distance = Number(values.distance)
  if (isBlank(values.distance)) errors.distance = 'Distance is required'
  else if (!Number.isFinite(distance) || distance <= 0) {
    errors.distance = 'Distance must be greater than 0'
  } else if (distance > MAX_TRIP_DISTANCE) {
    errors.distance = `Distance must be at most ${MAX_TRIP_DISTANCE.toLocaleString('uk-UA')} km`
  }

  if (!isBlank(values.hours) && !isWholeInRange(values.hours, 0, 99)) {
    errors.hours = 'Hours must be a whole number from 0 to 99'
  }
  if (!isBlank(values.minutes) && !isWholeInRange(values.minutes, 0, 59)) {
    errors.minutes = 'Minutes must be a whole number from 0 to 59'
  }

  if (!isBlank(values.odometer) && !isWholeInRange(values.odometer, 0, 2_000_000)) {
    errors.odometer = 'Odometer must be a whole number of 0 or more'
  }

  if (values.note.trim().length > MAX_TRIP_NOTE_LENGTH) {
    errors.note = `Note must be at most ${MAX_TRIP_NOTE_LENGTH} characters`
  }

  return errors
}

export const toTripPayload = (
  values: TripFormValues,
  { fallbackOdometer }: Pick<TripFormContext, 'fallbackOdometer'>,
): Omit<Trip, 'id'> => ({
  carId: values.carId,
  date: values.date,
  from: values.from.trim(),
  to: values.to.trim(),
  distance: Number(values.distance),
  duration: getDurationMinutes(values),
  odometer: isBlank(values.odometer) ? fallbackOdometer : Number(values.odometer),
  note: values.note.trim() || undefined,
})
