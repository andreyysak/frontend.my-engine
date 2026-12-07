import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getKpis } from '@api/kpi'
import { getUpcomingMaintenance } from '@/features/analytics/services/analytics.services.ts'

export const analyticsKeys = {
  all: ['kpis'] as const,
  byCar: (carId: string | 'all') => ['kpis', carId] as const,
}

export const upcomingMaintenanceKeys = {
  all: ['upcoming-maintenance'] as const,
  byCar: (carId: string | 'all') => ['upcoming-maintenance', carId] as const,
}

export const useAnalytics = (carId: string | 'all') => {
  return useQuery({
    queryKey: analyticsKeys.byCar(carId),
    queryFn: () => getKpis(carId),
    placeholderData: keepPreviousData,
  })
}

export const useUpcomingMaintenance = (carId: string | 'all') => {
  return useQuery({
    queryKey: upcomingMaintenanceKeys.byCar(carId),
    queryFn: () => getUpcomingMaintenance(carId),
    placeholderData: keepPreviousData,
  })
}
