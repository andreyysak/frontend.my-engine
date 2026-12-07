import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Maintenance } from '@shared/types'
import { getCarById, updateCar } from '@api/car'
import { addMaintenance } from '@api/maintenance'
import { carsKeys, remindersDueKeys } from '@/features/cars'
import { maintenanceKeys } from '@/features/maintenance/queries/maintenance.queries.ts'

const saveMaintenance = async (data: Omit<Maintenance, 'id'>) => {
  const record = await addMaintenance(data)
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
      ]),
  })
}
