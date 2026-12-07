import type { Car, ReminderDue } from '@shared/types'
import { getCars } from '@api/car'
import { getMaintenance } from '@api/maintenance'
import { getReminders } from '@api/reminder'
import { compareReminderDue, getReminderDue } from '@shared/utils/reminder-due.ts'

export interface CarReminderDue extends ReminderDue {
  car: Car
}

export const getRemindersDue = async (carId: string | 'all'): Promise<CarReminderDue[]> => {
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
}
