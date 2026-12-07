import type { Car } from '@shared/types'

export const cars: Car[] = [
  {
    id: 'car-1',
    type: 'car',
    brand: 'Toyota',
    model: 'Camry',
    year: 2018,
    mileage: 84200,
    vin: 'JTNB11HK103456789',
    engine: { powertrain: 'gasoline', volume: 2.5, power: 181 },
    transmission: { gearbox: 'automatic', drive: 'fwd' },
  },
  {
    id: 'car-2',
    type: 'car',
    brand: 'Tesla',
    model: 'Model 3',
    year: 2021,
    mileage: 42750,
    vin: '5YJ3E7EA1MF123456',
    engine: { powertrain: 'electric', power: 283 },
    battery: { capacity: 60, range: 491 },
    transmission: { gearbox: 'automatic', drive: 'rwd' },
  },
]
