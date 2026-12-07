export type FuelPeriod = 'all' | 'month' | 'quarter' | 'year' | 'custom'

export const FUEL_PERIODS: FuelPeriod[] = ['all', 'month', 'quarter', 'year', 'custom']

export const FUEL_PERIOD_LABELS: Record<FuelPeriod, string> = {
  all: 'All time',
  month: '30 days',
  quarter: '3 months',
  year: '12 months',
  custom: 'Custom',
}

const PERIOD_MONTHS: Partial<Record<FuelPeriod, number>> = { quarter: 3, year: 12 }

export interface DateRange {
  from?: string
  to?: string
}

const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const isFuelPeriod = (value: string | null): value is FuelPeriod =>
  value !== null && (FUEL_PERIODS as string[]).includes(value)

export const getPeriodRange = (
  period: FuelPeriod,
  today: string,
  custom: DateRange = {},
): DateRange => {
  if (period === 'all') return {}
  if (period === 'custom') return { from: custom.from || undefined, to: custom.to || undefined }

  const start = new Date(`${today}T00:00:00`)
  const months = PERIOD_MONTHS[period]
  if (months) start.setMonth(start.getMonth() - months)
  else start.setDate(start.getDate() - 30)

  return { from: toIso(start), to: today }
}

export const isInRange = (date: string, { from, to }: DateRange) =>
  (!from || date >= from) && (!to || date <= to)

export const filterByRange = <T extends { date: string }>(items: T[], range: DateRange) =>
  items.filter((item) => isInRange(item.date, range))
