export type KpiColor = 'blue' | 'green' | 'orange' | 'cyan' | 'red' | 'purple' | 'indigo' | 'gray'
export type KpiIconKey = 'wallet' | 'gauge' | 'road' | 'coins'
export type KpiGoodDirection = 'up' | 'down' | 'neutral'
export interface Kpi {
  id: string
  title: string
  iconKey: KpiIconKey
  value: number
  unit: string
  color: KpiColor
  change: number
  goodDirection: KpiGoodDirection
}
