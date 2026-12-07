import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Car } from '@shared/types'
import { addCar, deleteCar, updateCar } from '@api/car'
import { carsKeys, remindersDueKeys } from '@/features/cars/queries/cars.queries.ts'

const useInvalidateCars = () => {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: carsKeys.all }),
      queryClient.invalidateQueries({ queryKey: remindersDueKeys.all }),
    ])
}

export const useAddCar = () => {
  const invalidate = useInvalidateCars()

  return useMutation({
    mutationFn: (data: Omit<Car, 'id'>) => addCar(data),
    onSuccess: invalidate,
  })
}

export const useUpdateCar = () => {
  const invalidate = useInvalidateCars()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<Car, 'id'>> }) =>
      updateCar(id, data),
    onSuccess: invalidate,
  })
}

export const useDeleteCar = () => {
  const invalidate = useInvalidateCars()

  return useMutation({
    mutationFn: (id: string) => deleteCar(id),
    onSuccess: () => {
      void invalidate()
    },
  })
}
