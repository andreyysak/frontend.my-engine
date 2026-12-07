import { addMonths, parseLocalDate, toLocalIso } from '@shared/utils/dates.ts'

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

export const isFuelPeriod = (value: string | null): value is FuelPeriod =>
  value !== null && (FUEL_PERIODS as string[]).includes(value)

export const getPeriodRange = (
  period: FuelPeriod,
  today: string,
  custom: DateRange = {},
): DateRange => {
  if (period === 'all') return {}
  if (period === 'custom') return { from: custom.from || undefined, to: custom.to || undefined }

  const months = PERIOD_MONTHS[period]
  const start = parseLocalDate(today)
  const from = months ? addMonths(start, -months) : start
  if (!months) from.setDate(from.getDate() - 30)

  return { from: toLocalIso(from), to: today }
}

export const isInRange = (date: string, { from, to }: DateRange) =>
  (!from || date >= from) && (!to || date <= to)

export const filterByRange = <T extends { date: string }>(items: T[], range: DateRange) =>
  items.filter((item) => isInRange(item.date, range))
