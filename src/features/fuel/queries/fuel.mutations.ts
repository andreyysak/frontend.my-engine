import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getCarById, updateCar } from '@api/car'
import { addFuelLog } from '@api/fuel'
import { carsKeys, remindersDueKeys } from '@/features/cars'
import type { FuelLogPayload } from '@/features/fuel/model/fuel-form.ts'
import { fuelKeys } from '@/features/fuel/queries/fuel.queries.ts'

const saveFuelLog = async (data: FuelLogPayload) => {
  const log = await addFuelLog(data)
  const car = await getCarById(data.carId)
  if (car && data.odometer > car.mileage) await updateCar(car.id, { mileage: data.odometer })
  return log
}

export const useAddFuelLog = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveFuelLog,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: fuelKeys.all }),
        queryClient.invalidateQueries({ queryKey: carsKeys.all }),
        queryClient.invalidateQueries({ queryKey: remindersDueKeys.all }),
      ]),
  })
}
