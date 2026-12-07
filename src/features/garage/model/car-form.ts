import type { Car, CarType, DriveType, GearboxType, PowertrainType } from '@shared/types'
import { hasCombustionEngine, hasTractionBattery } from '@shared/types'

export interface CarFormValues {
  type: CarType
  brand: string
  model: string
  year: string
  mileage: string
  vin: string
  powertrain: PowertrainType
  volume: string
  power: string
  batteryCapacity: string
  batteryRange: string
  gearbox: GearboxType
  drive: DriveType
}

export type CarFormField = keyof CarFormValues

export type CarPayload = Omit<Car, 'id'>

export const EMPTY_CAR_FORM: CarFormValues = {
  type: 'car',
  brand: '',
  model: '',
  year: '',
  mileage: '',
  vin: '',
  powertrain: 'gasoline',
  volume: '',
  power: '',
  batteryCapacity: '',
  batteryRange: '',
  gearbox: 'manual',
  drive: 'fwd',
}

const toText = (value?: number) => (value === undefined ? '' : String(value))

const toOptionalNumber = (value: string) => (value.trim() === '' ? undefined : Number(value))

export const hasDriveChoice = (type: CarType) => type !== 'motorcycle'

export const applyFieldChange = <K extends CarFormField>(
  values: CarFormValues,
  field: K,
  value: CarFormValues[K],
): CarFormValues => {
  const next = { ...values, [field]: value }

  if (field === 'powertrain') {
    if (!hasCombustionEngine(next.powertrain)) next.volume = ''
    if (!hasTractionBattery(next.powertrain)) {
      next.batteryCapacity = ''
      next.batteryRange = ''
    }
  }

  if (field === 'type' && !hasDriveChoice(next.type)) next.drive = 'rwd'

  return next
}

export const fromCar = (car: Car): CarFormValues => ({
  type: car.type,
  brand: car.brand,
  model: car.model,
  year: String(car.year),
  mileage: String(car.mileage),
  vin: car.vin ?? '',
  powertrain: car.engine.powertrain,
  volume: toText(car.engine.volume),
  power: toText(car.engine.power),
  batteryCapacity: toText(car.battery?.capacity),
  batteryRange: toText(car.battery?.range),
  gearbox: car.transmission.gearbox,
  drive: car.transmission.drive,
})

export const toCarPayload = (values: CarFormValues): CarPayload => {
  const { powertrain } = values
  const vin = values.vin.trim().toUpperCase()
  const payload: CarPayload = {
    type: values.type,
    brand: values.brand.trim(),
    model: values.model.trim(),
    year: Number(values.year),
    mileage: Number(values.mileage),
    engine: {
      powertrain,
      power: toOptionalNumber(values.power),
      volume: hasCombustionEngine(powertrain) ? toOptionalNumber(values.volume) : undefined,
    },
    transmission: {
      gearbox: values.gearbox,
      drive: hasDriveChoice(values.type) ? values.drive : 'rwd',
    },
  }

  if (vin) payload.vin = vin

  if (hasTractionBattery(powertrain)) {
    payload.battery = {
      capacity: toOptionalNumber(values.batteryCapacity),
      range: toOptionalNumber(values.batteryRange),
    }
  }

  return payload
}
