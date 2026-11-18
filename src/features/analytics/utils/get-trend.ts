import type { KpiGoodDirection, StatusVariant } from '@shared/types'

export type KpiTrend = Extract<StatusVariant, 'success' | 'danger' | 'neutral'>

export const getTrend = (change: number, goodDirection: KpiGoodDirection): KpiTrend => {
  if (goodDirection === 'neutral' || change === 0) return 'neutral'

  const direction = change > 0 ? 'up' : 'down'

  return direction === goodDirection ? 'success' : 'danger'
}
