import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { Car, FuelLog } from '@shared/types'
import { getCars } from '@api/car'
import { getFuelLogs } from '@api/fuel'

export type FuelRecord = FuelLog & { car: Car }

export const fuelKeys = {
  all: ['fuel'] as const,
  byCar: (carId: string | 'all') => ['fuel', carId] as const,
}

const getFuelRecords = async (carId: string | 'all'): Promise<FuelRecord[]> => {
  const cars = await getCars()
  const targetCars = carId === 'all' ? cars : cars.filter((car) => car.id === carId)
  const lists = await Promise.all(
    targetCars.map(async (car) => (await getFuelLogs(car.id)).map((log) => ({ ...log, car }))),
  )

  return lists.flat().sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer)
}

export const useFuelRecords = (carId: string | 'all') => {
  return useQuery({
    queryKey: fuelKeys.byCar(carId),
    queryFn: () => getFuelRecords(carId),
    placeholderData: keepPreviousData,
  })
}
