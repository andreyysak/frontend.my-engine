import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { Car, Trip } from '@shared/types'
import { getCars } from '@api/car'
import { getTrips } from '@api/trip'

export type TripRecord = Trip & { car: Car }

export const tripsKeys = {
  all: ['trips'] as const,
  byCar: (carId: string | 'all') => ['trips', carId] as const,
}

const getTripRecords = async (carId: string | 'all'): Promise<TripRecord[]> => {
  const cars = await getCars()
  const targetCars = carId === 'all' ? cars : cars.filter((car) => car.id === carId)
  const lists = await Promise.all(
    targetCars.map(async (car) => (await getTrips(car.id)).map((trip) => ({ ...trip, car }))),
  )

  return lists.flat().sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer)
}

export const useTripRecords = (carId: string | 'all') => {
  return useQuery({
    queryKey: tripsKeys.byCar(carId),
    queryFn: () => getTripRecords(carId),
    placeholderData: keepPreviousData,
  })
}
