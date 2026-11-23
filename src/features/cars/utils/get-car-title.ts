import type { Car } from '@shared/types'

export const getCarTitle = (car: Car) => {
  return `${car.brand} ${car.model} ${car.year}`
}
