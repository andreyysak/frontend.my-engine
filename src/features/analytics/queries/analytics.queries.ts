import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getKpis } from '@api/kpi'
import { getMonthlyExpenses } from '@api/expense'
import {
  getRecentEvents,
  getUpcomingMaintenance,
} from '@/features/analytics/services/analytics.services.ts'

export const analyticsKeys = {
  all: ['kpis'] as const,
  byCar: (carId: string | 'all') => ['kpis', carId] as const,
}

export const upcomingMaintenanceKeys = {
  all: ['upcoming-maintenance'] as const,
  byCar: (carId: string | 'all') => ['upcoming-maintenance', carId] as const,
}

export const expensesKeys = {
  all: ['expenses'] as const,
  byCar: (carId: string | 'all') => ['expenses', carId] as const,
}

export const recentEventsKeys = {
  all: ['recent-events'] as const,
  byCar: (carId: string | 'all') => ['recent-events', carId] as const,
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

export const useMonthlyExpenses = (carId: string | 'all') => {
  return useQuery({
    queryKey: expensesKeys.byCar(carId),
    queryFn: () => getMonthlyExpenses(carId),
    placeholderData: keepPreviousData,
  })
}

export const useRecentEvents = (carId: string | 'all') => {
  return useQuery({
    queryKey: recentEventsKeys.byCar(carId),
    queryFn: () => getRecentEvents(carId),
    placeholderData: keepPreviousData,
  })
}
