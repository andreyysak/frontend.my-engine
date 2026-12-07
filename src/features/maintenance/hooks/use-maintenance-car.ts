import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export const useMaintenanceCar = () => {
  const [params, setParams] = useSearchParams()
  const carId = params.get('car') ?? 'all'

  const setCarId = useCallback(
    (next: string) =>
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          if (next === 'all') updated.delete('car')
          else updated.set('car', next)
          return updated
        },
        { replace: true },
      ),
    [setParams],
  )

  return { carId, setCarId }
}
