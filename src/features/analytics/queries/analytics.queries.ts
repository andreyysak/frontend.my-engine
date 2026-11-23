import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getKpis } from '@api/kpi'

export const analyticsKeys = {
  all: ['kpis'] as const,
  byCar: (carId: string | 'all') => ['kpis', carId] as const,
}

export const useAnalytics = (carId: string | 'all') => {
  return useQuery({
    queryKey: analyticsKeys.byCar(carId),
    queryFn: () => getKpis(carId),
    placeholderData: keepPreviousData,
  })
}
