import { useQuery } from '@tanstack/react-query'
import { getKpis } from '@api/kpi'

export const analyticsKeys = {
  all: ['kpis'] as const,
}

export const useAnalytics = () => {
  return useQuery({
    queryKey: analyticsKeys.all,
    queryFn: getKpis,
  })
}
