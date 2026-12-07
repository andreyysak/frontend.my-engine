import type { Car, ChargeLog, FuelLogKind, LiquidFuel, RefuelLog } from '@shared/types'
import { POWERTRAIN_FUELS, POWERTRAIN_LOG_KINDS } from '@shared/types'

export interface FuelFormValues {
  carId: string
  kind: FuelLogKind
  fuel: LiquidFuel | ''
  date: string
  amount: string
  unitPrice: string
  total: string
  odometer: string
  station: string
  isFullTank: boolean
}

export type FuelFormField = keyof FuelFormValues

export type FuelFormErrors = Partial<Record<FuelFormField, string>>

export interface FuelFormContext {
  today: string
  minOdometer: number
}

export type FuelLogPayload = Omit<RefuelLog, 'id'> | Omit<ChargeLog, 'id'>

const isBlank = (value: string) => value.trim() === ''

const round2 = (value: number) => Math.round(value * 100) / 100

const toPositive = (value: string) => {
  if (isBlank(value)) return null
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : null
}

export const applyFuelFieldChange = <K extends FuelFormField>(
  values: FuelFormValues,
  field: K,
  value: FuelFormValues[K],
): FuelFormValues => {
  const next = { ...values, [field]: value }

  if (field === 'amount' || field === 'unitPrice') {
    const amount = toPositive(next.amount)
    const price = toPositive(next.unitPrice)
    return amount && price ? { ...next, total: String(round2(amount * price)) } : next
  }

  if (field === 'total') {
    const total = toPositive(next.total)
    if (!total) return next
    const amount = toPositive(next.amount)
    if (amount) return { ...next, unitPrice: String(round2(total / amount)) }
    const price = toPositive(next.unitPrice)
    if (price) return { ...next, amount: String(round2(total / price)) }
  }

  return next
}

export const getLogKinds = (car?: Car): FuelLogKind[] =>
  car ? POWERTRAIN_LOG_KINDS[car.engine.powertrain] : ['refuel']

export const getFuels = (car?: Car): LiquidFuel[] =>
  car ? POWERTRAIN_FUELS[car.engine.powertrain] : []

export const applyCar = (values: FuelFormValues, car?: Car): FuelFormValues => {
  const kinds = getLogKinds(car)
  const fuels = getFuels(car)
  return {
    ...values,
    carId: car?.id ?? '',
    kind: kinds.includes(values.kind) ? values.kind : kinds[0],
    fuel: values.fuel && fuels.includes(values.fuel) ? values.fuel : (fuels[0] ?? ''),
    odometer: car ? String(car.mileage) : values.odometer,
  }
}

export const createFuelForm = (today: string, car?: Car): FuelFormValues =>
  applyCar(
    {
      carId: '',
      kind: 'refuel',
      fuel: '',
      date: today,
      amount: '',
      unitPrice: '',
      total: '',
      odometer: '',
      station: '',
      isFullTank: true,
    },
    car,
  )

const checkPositive = (value: string, label: string) => {
  if (isBlank(value)) return `${label} is required`
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? undefined : `${label} must be greater than 0`
}

export const validateFuelForm = (
  values: FuelFormValues,
  { today, minOdometer }: FuelFormContext,
): FuelFormErrors => {
  const errors: FuelFormErrors = {}
  const unit = values.kind === 'refuel' ? 'Liters' : 'kWh'

  if (!values.carId) errors.carId = 'Choose a car'
  if (values.kind === 'refuel' && !values.fuel) errors.fuel = 'Choose a fuel'
  if (isBlank(values.date)) errors.date = 'Date is required'
  else if (values.date > today) errors.date = 'Date cannot be in the future'

  const amount = checkPositive(values.amount, unit)
  if (amount) errors.amount = amount
  const price = checkPositive(values.unitPrice, 'Price')
  if (price) errors.unitPrice = price

  const odometer = Number(values.odometer)
  if (isBlank(values.odometer)) errors.odometer = 'Odometer is required'
  else if (!Number.isInteger(odometer) || odometer < 0) {
    errors.odometer = 'Odometer must be a whole number of 0 or more'
  } else if (odometer < minOdometer) {
    errors.odometer = `Odometer cannot be less than the previous record (${minOdometer.toLocaleString('uk-UA')} km)`
  }

  if (!isBlank(values.total) && !toPositive(values.total)) {
    errors.total = 'Total must be greater than 0'
  }

  return errors
}

export const getTotal = (values: FuelFormValues) => {
  const total = toPositive(values.total)
  if (total) return round2(total)
  const amount = toPositive(values.amount)
  const price = toPositive(values.unitPrice)
  return amount && price ? round2(amount * price) : null
}

export const toFuelLogPayload = (values: FuelFormValues): FuelLogPayload => {
  const amount = Number(values.amount)
  const price = Number(values.unitPrice)
  const base = {
    carId: values.carId,
    date: values.date,
    odometer: Number(values.odometer),
    totalCost: getTotal(values) ?? round2(amount * price),
    station: values.station.trim() || undefined,
  }

  return values.kind === 'refuel'
    ? {
        ...base,
        kind: 'refuel',
        fuel: values.fuel as LiquidFuel,
        liters: amount,
        pricePerLiter: price,
        isFullTank: values.isFullTank,
      }
    : { ...base, kind: 'charge', kwh: amount, pricePerKwh: price }
}
