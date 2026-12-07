import type { Car, ChargeLog, FuelLogKind, LiquidFuel, RefuelLog } from '@shared/types'
import { POWERTRAIN_FUELS, POWERTRAIN_LOG_KINDS } from '@shared/types'

export interface FuelFormValues {
  carId: string
  kind: FuelLogKind
  fuel: LiquidFuel | ''
  date: string
  amount: string
  unitPrice: string
  odometer: string
  station: string
  isFullTank: boolean
}

export type FuelFormField = keyof FuelFormValues

export type FuelFormErrors = Partial<Record<FuelFormField, string>>

export type FuelLogPayload = Omit<RefuelLog, 'id'> | Omit<ChargeLog, 'id'>

const isBlank = (value: string) => value.trim() === ''

const round2 = (value: number) => Math.round(value * 100) / 100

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

export const validateFuelForm = (values: FuelFormValues): FuelFormErrors => {
  const errors: FuelFormErrors = {}
  const unit = values.kind === 'refuel' ? 'Liters' : 'kWh'

  if (!values.carId) errors.carId = 'Choose a car'
  if (values.kind === 'refuel' && !values.fuel) errors.fuel = 'Choose a fuel'
  if (isBlank(values.date)) errors.date = 'Date is required'

  const amount = checkPositive(values.amount, unit)
  if (amount) errors.amount = amount
  const price = checkPositive(values.unitPrice, 'Price')
  if (price) errors.unitPrice = price

  const odometer = Number(values.odometer)
  if (isBlank(values.odometer)) errors.odometer = 'Odometer is required'
  else if (!Number.isInteger(odometer) || odometer < 0) {
    errors.odometer = 'Odometer must be a whole number of 0 or more'
  }

  return errors
}

export const getTotal = (values: FuelFormValues) => {
  const amount = Number(values.amount)
  const price = Number(values.unitPrice)
  if (isBlank(values.amount) || isBlank(values.unitPrice)) return null
  if (!Number.isFinite(amount) || !Number.isFinite(price)) return null
  return round2(amount * price)
}

export const toFuelLogPayload = (values: FuelFormValues): FuelLogPayload => {
  const amount = Number(values.amount)
  const price = Number(values.unitPrice)
  const base = {
    carId: values.carId,
    date: values.date,
    odometer: Number(values.odometer),
    totalCost: round2(amount * price),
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
