import type { Kpi } from '@shared/types'
import { kpis } from '@/mocks'
import { delay } from '@shared/utils/delay.ts'

const store: Kpi[] = [...kpis]

export const getKpis = async (): Promise<Kpi[]> => {
  await delay()
  return [...store]
}
