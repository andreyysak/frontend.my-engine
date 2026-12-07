import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addTrip } from '@api/trip'
import { tripsKeys } from '@/features/trips/queries/trips.queries.ts'

export const useAddTrip = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addTrip,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripsKeys.all }),
  })
}
