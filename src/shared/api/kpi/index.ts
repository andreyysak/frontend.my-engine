import type { Kpi } from '@shared/types'
import { kpis, kpisByCar } from '@/mocks'
import { delay } from '@shared/utils/delay.ts'

export const getKpis = async (carId: string | 'all' = 'all'): Promise<Kpi[]> => {
  await delay()
  const source = carId === 'all' ? kpis : (kpisByCar[carId] ?? [])
  return source.map((kpi) => ({ ...kpi }))
}
