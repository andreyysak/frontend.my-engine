import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCars } from '@api/car'
import { getRemindersDue } from '@/features/cars/services/reminders-due.service.ts'

export const carsKeys = {
  all: ['cars'] as const,
}

export const remindersDueKeys = {
  all: ['reminders-due'] as const,
  byCar: (carId: string | 'all') => ['reminders-due', carId] as const,
}

export const useCars = () => {
  return useQuery({
    queryKey: carsKeys.all,
    queryFn: getCars,
  })
}

export const useRemindersDue = (carId: string | 'all') => {
  return useQuery({
    queryKey: remindersDueKeys.byCar(carId),
    queryFn: () => getRemindersDue(carId),
    placeholderData: keepPreviousData,
  })
}
