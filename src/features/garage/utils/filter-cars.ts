import type { Car, CarType } from '@shared/types'
import { getCarTitle } from '@/features/cars'

export type CarTypeFilter = CarType | 'all'

export interface CarFilters {
  type: CarTypeFilter
  query: string
}

export const filterCars = (cars: Car[], { type, query }: CarFilters) => {
  const normalized = query.trim().toLowerCase()

  return cars.filter(
    (car) =>
      (type === 'all' || car.type === type) &&
      (!normalized || getCarTitle(car).toLowerCase().includes(normalized)),
  )
}
