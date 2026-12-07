import type { Car, CarType, DriveType, GearboxType, PowertrainType } from '@shared/types'

export interface CarFormValues {
  type: CarType
  brand: string
  model: string
  year: string
  mileage: string
  powertrain: PowertrainType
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
  powertrain: 'gasoline',
  gearbox: 'manual',
  drive: 'fwd',
}

export const fromCar = (car: Car): CarFormValues => ({
  type: car.type,
  brand: car.brand,
  model: car.model,
  year: String(car.year),
  mileage: String(car.mileage),
  powertrain: car.engine.powertrain,
  gearbox: car.transmission.gearbox,
  drive: car.transmission.drive,
})

export const toCarPayload = (values: CarFormValues): CarPayload => ({
  type: values.type,
  brand: values.brand.trim(),
  model: values.model.trim(),
  year: Number(values.year),
  mileage: Number(values.mileage),
  engine: { powertrain: values.powertrain },
  transmission: { gearbox: values.gearbox, drive: values.drive },
})
