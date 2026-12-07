import type { Car, FuelLog, Maintenance, ReminderDue, Trip } from '@shared/types'
import { getCars } from '@api/car'
import { getFuelLogs } from '@api/fuel'
import { getMaintenance } from '@api/maintenance'
import { getTrips } from '@api/trip'
import { getReminders } from '@api/reminder'
import { compareReminderDue, getReminderDue } from '@shared/utils/reminder-due.ts'

export const UPCOMING_MAINTENANCE_LIMIT = 4
export const RECENT_EVENTS_LIMIT = 10

export interface UpcomingMaintenance extends ReminderDue {
  car: Car
}

export const getUpcomingMaintenance = async (
  carId: string | 'all',
  limit = UPCOMING_MAINTENANCE_LIMIT,
): Promise<UpcomingMaintenance[]> => {
  const [cars, reminders] = await Promise.all([
    getCars(),
    getReminders(carId === 'all' ? undefined : carId),
  ])
  const targetCars = carId === 'all' ? cars : cars.filter((car) => car.id === carId)
  const maintenances = (await Promise.all(targetCars.map((car) => getMaintenance(car.id)))).flat()
  const carById = new Map(targetCars.map((car) => [car.id, car]))

  return reminders
    .filter((reminder) => reminder.enabled && carById.has(reminder.carId))
    .map((reminder) => {
      const car = carById.get(reminder.carId) as Car
      return { ...getReminderDue(reminder, maintenances, car.mileage), car }
    })
    .sort(compareReminderDue)
    .slice(0, limit)
}

export type RecentEvent =
  | { kind: 'fuel'; id: string; date: string; car: Car; data: FuelLog }
  | { kind: 'trip'; id: string; date: string; car: Car; data: Trip }
  | { kind: 'maintenance'; id: string; date: string; car: Car; data: Maintenance }

export const getRecentEvents = async (
  carId: string | 'all',
  limit = RECENT_EVENTS_LIMIT,
): Promise<RecentEvent[]> => {
  const cars = await getCars()
  const targetCars = carId === 'all' ? cars : cars.filter((car) => car.id === carId)

  const perCar = await Promise.all(
    targetCars.map(async (car) => {
      const [fuelLogs, trips, maintenances] = await Promise.all([
        getFuelLogs(car.id),
        getTrips(car.id),
        getMaintenance(car.id),
      ])

      return [
        ...fuelLogs.map((data): RecentEvent => ({
          kind: 'fuel',
          id: data.id,
          date: data.date,
          car,
          data,
        })),
        ...trips.map((data): RecentEvent => ({
          kind: 'trip',
          id: data.id,
          date: data.date,
          car,
          data,
        })),
        ...maintenances.map((data): RecentEvent => ({
          kind: 'maintenance',
          id: data.id,
          date: data.date,
          car,
          data,
        })),
      ]
    }),
  )

  return perCar
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}
