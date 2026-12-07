import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { Car, Maintenance } from '@shared/types'
import { getCars } from '@api/car'
import { getMaintenance } from '@api/maintenance'
import { getReminders } from '@api/reminder'

export interface MaintenanceRecord extends Maintenance {
  car: Car
}

export const maintenanceKeys = {
  all: ['maintenance'] as const,
  byCar: (carId: string | 'all') => ['maintenance', carId] as const,
}

const getMaintenanceHistory = async (carId: string | 'all'): Promise<MaintenanceRecord[]> => {
  const cars = await getCars()
  const targetCars = carId === 'all' ? cars : cars.filter((car) => car.id === carId)
  const lists = await Promise.all(
    targetCars.map(async (car) =>
      (await getMaintenance(car.id)).map((record) => ({ ...record, car })),
    ),
  )

  return lists.flat().sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer)
}

export const remindersKeys = {
  all: ['reminders'] as const,
}

export const useReminders = () => {
  return useQuery({
    queryKey: remindersKeys.all,
    queryFn: () => getReminders(),
  })
}

export const useMaintenanceHistory = (carId: string | 'all') => {
  return useQuery({
    queryKey: maintenanceKeys.byCar(carId),
    queryFn: () => getMaintenanceHistory(carId),
    placeholderData: keepPreviousData,
  })
}
