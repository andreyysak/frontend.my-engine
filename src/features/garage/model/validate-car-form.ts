import { hasCombustionEngine, hasTractionBattery } from '@shared/types'
import type { CarFormField, CarFormValues } from '@/features/garage/model/car-form.ts'

export type CarFormErrors = Partial<Record<CarFormField, string>>

export const MIN_CAR_YEAR = 1900
export const MAX_MILEAGE = 2_000_000
export const MAX_NAME_LENGTH = 40
export const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/

const isBlank = (value: string) => value.trim() === ''

const toNumber = (value: string) => (isBlank(value) ? Number.NaN : Number(value))

const validateName = (value: string, label: string) => {
  if (isBlank(value)) return `${label} is required`
  if (value.trim().length > MAX_NAME_LENGTH)
    return `${label} must be at most ${MAX_NAME_LENGTH} characters`
  return undefined
}

const validatePositive = (value: string, label: string, max: number) => {
  if (isBlank(value)) return undefined
  const number = toNumber(value)
  if (!Number.isFinite(number) || number <= 0) return `${label} must be greater than 0`
  if (number > max) return `${label} must be at most ${max.toLocaleString('uk-UA')}`
  return undefined
}

export const validateCarForm = (
  values: CarFormValues,
  currentYear: number = new Date().getFullYear(),
): CarFormErrors => {
  const errors: CarFormErrors = {}

  errors.brand = validateName(values.brand, 'Brand')
  errors.model = validateName(values.model, 'Model')

  const year = toNumber(values.year)
  if (isBlank(values.year)) errors.year = 'Year is required'
  else if (!Number.isInteger(year) || year < MIN_CAR_YEAR || year > currentYear) {
    errors.year = `Year must be between ${MIN_CAR_YEAR} and ${currentYear}`
  }

  const mileage = toNumber(values.mileage)
  if (isBlank(values.mileage)) errors.mileage = 'Mileage is required'
  else if (!Number.isInteger(mileage) || mileage < 0) {
    errors.mileage = 'Mileage must be a whole number of 0 or more'
  } else if (mileage > MAX_MILEAGE) {
    errors.mileage = `Mileage must be at most ${MAX_MILEAGE.toLocaleString('uk-UA')} km`
  }

  errors.power = validatePositive(values.power, 'Power', 2000)

  if (hasCombustionEngine(values.powertrain)) {
    errors.volume = validatePositive(values.volume, 'Engine volume', 20)
  }

  if (hasTractionBattery(values.powertrain)) {
    errors.batteryCapacity = validatePositive(values.batteryCapacity, 'Battery capacity', 300)
    errors.batteryRange = validatePositive(values.batteryRange, 'Electric range', 2000)
  }

  const vin = values.vin.trim().toUpperCase()
  if (vin && !VIN_PATTERN.test(vin)) {
    errors.vin = 'VIN must be 17 letters and digits without I, O and Q'
  }

  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as CarFormErrors
}

export const isCarFormValid = (errors: CarFormErrors) => Object.keys(errors).length === 0
