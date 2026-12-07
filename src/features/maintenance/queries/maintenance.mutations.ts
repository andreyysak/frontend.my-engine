import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Maintenance, ServiceInterval } from '@shared/types'
import { getCarById, updateCar } from '@api/car'
import { addMaintenance } from '@api/maintenance'
import { saveReminderInterval } from '@api/reminder'
import { carsKeys, remindersDueKeys } from '@/features/cars'
import {
  maintenanceKeys,
  remindersKeys,
} from '@/features/maintenance/queries/maintenance.queries.ts'

interface SaveMaintenanceInput {
  data: Omit<Maintenance, 'id'>
  interval: ServiceInterval | null
}

const saveMaintenance = async ({ data, interval }: SaveMaintenanceInput) => {
  const record = await addMaintenance(data)
  if (interval) await saveReminderInterval(data.carId, data.items[0].type, interval)
  const car = await getCarById(data.carId)
  if (car && data.odometer > car.mileage) await updateCar(car.id, { mileage: data.odometer })
  return record
}

export const useAddMaintenance = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveMaintenance,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: maintenanceKeys.all }),
        queryClient.invalidateQueries({ queryKey: remindersDueKeys.all }),
        queryClient.invalidateQueries({ queryKey: carsKeys.all }),
        queryClient.invalidateQueries({ queryKey: remindersKeys.all }),
      ]),
  })
}
