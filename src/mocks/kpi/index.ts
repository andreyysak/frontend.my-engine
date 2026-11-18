import type { Kpi } from '@shared/types'

export const kpis: Kpi[] = [
  {
    id: 'kpi-expenses',
    title: 'Expenses this month',
    iconKey: 'wallet',
    value: 12480,
    unit: '₴',
    color: 'orange',
    change: 12.5,
    goodDirection: 'down',
  },
  {
    id: 'kpi-consumption',
    title: 'Average Fuel Consumption',
    iconKey: 'gauge',
    value: 7.4,
    unit: 'L/100 km',
    color: 'green',
    change: -4.2,
    goodDirection: 'down',
  },
  {
    id: 'kpi-mileage',
    title: 'Monthly Mileage',
    iconKey: 'road',
    value: 1240,
    unit: 'km',
    color: 'cyan',
    change: 8,
    goodDirection: 'neutral',
  },
  {
    id: 'kpi-cost-per-km',
    title: 'Cost per Kilometer',
    iconKey: 'coins',
    value: 4.8,
    unit: '₴/km',
    color: 'purple',
    change: -2.1,
    goodDirection: 'down',
  },
]
