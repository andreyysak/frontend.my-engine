export type CarType = 'car' | 'motorcycle' | 'truck'

export type PowertrainType = 'diesel' | 'gasoline' | 'gasoline_lpg' | 'electric' | 'hybrid' | 'phev'

export type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'

export type DriveType = 'fwd' | 'rwd' | 'awd'

export interface CarEngine {
  powertrain: PowertrainType
  volume?: number
  power?: number
}

export interface CarTransmission {
  gearbox: GearboxType
  drive: DriveType
}

export interface CarDimensions {
  length?: number
  width?: number
  height?: number
  weight?: number
}

export interface Car {
  id: string
  type: CarType
  brand: string
  model: string
  year: number
  mileage: number
  engine: CarEngine
  transmission: CarTransmission
  dimensions?: CarDimensions
}

export const CAR_TYPE_LABELS: Record<CarType, string> = {
  car: 'Car',
  motorcycle: 'Motorcycle',
  truck: 'Truck',
}

export const POWERTRAIN_LABELS: Record<PowertrainType, string> = {
  diesel: 'Diesel',
  gasoline: 'Gasoline',
  gasoline_lpg: 'Gasoline + LPG',
  electric: 'Electric',
  hybrid: 'Hybrid',
  phev: 'Plug-in hybrid',
}

export const GEARBOX_LABELS: Record<GearboxType, string> = {
  manual: 'Manual',
  automatic: 'Automatic',
  robot: 'Robotic',
  cvt: 'CVT',
}

export const DRIVE_LABELS: Record<DriveType, string> = {
  fwd: 'Front-wheel drive',
  rwd: 'Rear-wheel drive',
  awd: 'All-wheel drive',
}
