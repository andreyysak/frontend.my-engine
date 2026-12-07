import type { DistanceUnit, Kpi, Trip } from '@shared/types'
import { DISTANCE_UNIT_SHORT, toDistance } from '@shared/utils/units.ts'

const DEFAULT_FIRST_DAY = 1

interface WeekInfoLocale extends Intl.Locale {
  weekInfo?: { firstDay: number }
  getWeekInfo?: () => { firstDay: number }
}

export const getLocaleFirstDay = (locale: string) => {
  try {
    const info = new Intl.Locale(locale) as WeekInfoLocale
    const firstDay = info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay
    return firstDay === undefined ? DEFAULT_FIRST_DAY : firstDay % 7
  } catch {
    return DEFAULT_FIRST_DAY
  }
}

const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const getWeekStart = (today: string, firstDay = DEFAULT_FIRST_DAY) => {
  const date = new Date(`${today}T00:00:00`)
  const shift = (date.getDay() - firstDay + 7) % 7
  date.setDate(date.getDate() - shift)
  return toIso(date)
}

export const getMonthStart = (today: string) => `${today.slice(0, 7)}-01`

export const sumDistance = (trips: Trip[], from: string, to: string) =>
  trips
    .filter((trip) => trip.date >= from && trip.date <= to)
    .reduce((sum, trip) => sum + trip.distance, 0)

export const getTripStats = (trips: Trip[], today: string, firstDay = DEFAULT_FIRST_DAY) => {
  const monthStart = getMonthStart(today)
  const monthTrips = trips.filter((trip) => trip.date >= monthStart && trip.date <= today)

  return {
    week: sumDistance(trips, getWeekStart(today, firstDay), today),
    month: sumDistance(trips, monthStart, today),
    monthTrips: monthTrips.length,
  }
}

export const getTripKpis = (
  trips: Trip[],
  today: string,
  firstDay?: number,
  distanceUnit: DistanceUnit = 'km',
): Kpi[] => {
  const stats = getTripStats(trips, today, firstDay)
  const unit = DISTANCE_UNIT_SHORT[distanceUnit]

  return [
    {
      id: 'trips-week',
      title: 'Driven this week',
      iconKey: 'road',
      value: Math.round(toDistance(stats.week, distanceUnit)),
      unit,
      color: 'blue',
      change: 0,
      goodDirection: 'neutral',
    },
    {
      id: 'trips-month',
      title: 'Driven this month',
      iconKey: 'road',
      value: Math.round(toDistance(stats.month, distanceUnit)),
      unit,
      color: 'cyan',
      change: 0,
      goodDirection: 'neutral',
    },
    {
      id: 'trips-month-count',
      title: 'Trips this month',
      iconKey: 'gauge',
      value: stats.monthTrips,
      unit: stats.monthTrips === 1 ? 'trip' : 'trips',
      color: 'indigo',
      change: 0,
      goodDirection: 'neutral',
    },
  ]
}

export interface WeeklyDistance {
  start: string
  end: string
  distance: number
}

export const getWeeklyDistance = (
  trips: Trip[],
  today: string,
  weeks = 12,
  firstDay = DEFAULT_FIRST_DAY,
): WeeklyDistance[] => {
  const current = new Date(`${getWeekStart(today, firstDay)}T00:00:00`)

  return Array.from({ length: weeks }, (_, index) => {
    const start = new Date(current)
    start.setDate(start.getDate() - (weeks - 1 - index) * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    const range = { start: toIso(start), end: toIso(end) }
    return { ...range, distance: sumDistance(trips, range.start, range.end) }
  })
}
