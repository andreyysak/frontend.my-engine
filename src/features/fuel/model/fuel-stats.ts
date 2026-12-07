import type { AppSettings, FuelLog, Kpi, RefuelLog } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'
import {
  CURRENCY_SYMBOLS,
  isMpg,
  VOLUME_UNIT_SHORT,
  getConsumptionUnit,
  toConsumption,
  toPricePerVolume,
} from '@shared/utils/units.ts'

const round = (value: number, digits: number) => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

const isRefuel = (log: FuelLog): log is RefuelLog => log.kind === 'refuel'

export interface ConsumptionSegment {
  log: RefuelLog
  liters: number
  distance: number
  consumption: number
}

export const getConsumptionSegments = (logs: FuelLog[]): ConsumptionSegment[] => {
  const groups = new Map<string, RefuelLog[]>()
  logs.filter(isRefuel).forEach((log) => {
    const key = `${log.carId}:${log.fuel}`
    groups.set(key, [...(groups.get(key) ?? []), log])
  })

  const segments: ConsumptionSegment[] = []

  groups.forEach((carLogs) => {
    const sorted = [...carLogs].sort((a, b) => a.odometer - b.odometer)
    let lastFull: RefuelLog | null = null
    let pending = 0

    sorted.forEach((log) => {
      if (!lastFull) {
        if (log.isFullTank) lastFull = log
        return
      }
      pending += log.liters
      if (log.isFullTank) {
        const distance = log.odometer - lastFull.odometer
        if (distance > 0) {
          segments.push({ log, liters: pending, distance, consumption: (pending / distance) * 100 })
        }
        lastFull = log
        pending = 0
      }
    })
  })

  return segments.sort(
    (a, b) => a.log.date.localeCompare(b.log.date) || a.log.odometer - b.log.odometer,
  )
}

export const getAverageConsumption = (logs: FuelLog[]) => {
  const segments = getConsumptionSegments(logs)
  const liters = segments.reduce((sum, segment) => sum + segment.liters, 0)
  const distance = segments.reduce((sum, segment) => sum + segment.distance, 0)
  return distance > 0 ? (liters / distance) * 100 : null
}

export const getMonthCost = (logs: FuelLog[], today: string) => {
  const month = today.slice(0, 7)
  const total = logs
    .filter((log) => log.date.startsWith(month))
    .reduce((sum, log) => sum + log.totalCost, 0)
  return round(total, 2)
}

export const getAveragePricePerLiter = (logs: FuelLog[]) => {
  const refuels = logs.filter(isRefuel)
  const liters = refuels.reduce((sum, log) => sum + log.liters, 0)
  if (liters === 0) return null
  const cost = refuels.reduce((sum, log) => sum + log.liters * log.pricePerLiter, 0)
  return cost / liters
}

const isMpgUnits = (units: Pick<AppSettings, 'distanceUnit' | 'volumeUnit'>) =>
  isMpg(units.distanceUnit, units.volumeUnit)

export const getFuelKpis = (
  logs: FuelLog[],
  today: string,
  units: Pick<AppSettings, 'distanceUnit' | 'volumeUnit' | 'currency'> = DEFAULT_SETTINGS,
): Kpi[] => {
  const symbol = CURRENCY_SYMBOLS[units.currency]
  const consumption = getAverageConsumption(logs)
  const price = getAveragePricePerLiter(logs)

  const kpis: (Kpi | null)[] = [
    consumption === null
      ? null
      : {
          id: 'fuel-consumption',
          title: 'Average consumption',
          iconKey: 'gauge',
          value: round(toConsumption(consumption, units.distanceUnit, units.volumeUnit), 1),
          unit: getConsumptionUnit(units.distanceUnit, units.volumeUnit),
          color: 'green',
          change: 0,
          goodDirection: isMpgUnits(units) ? 'up' : 'down',
        },
    {
      id: 'fuel-month-cost',
      title: 'Spent on fuel this month',
      iconKey: 'wallet',
      value: round(getMonthCost(logs, today), 0),
      unit: symbol,
      color: 'orange',
      change: 0,
      goodDirection: 'down',
    },
    price === null
      ? null
      : {
          id: 'fuel-price',
          title: `Average price per ${units.volumeUnit === 'gal' ? 'gallon' : 'liter'}`,
          iconKey: 'coins',
          value: round(toPricePerVolume(price, units.volumeUnit), 2),
          unit: `${symbol}/${VOLUME_UNIT_SHORT[units.volumeUnit]}`,
          color: 'purple',
          change: 0,
          goodDirection: 'down',
        },
  ]

  return kpis.filter((kpi): kpi is Kpi => kpi !== null)
}

export const getPriceSeries = (logs: FuelLog[]) => {
  const refuels = logs.filter(isRefuel)
  const counts = new Map<RefuelLog['fuel'], number>()
  refuels.forEach((log) => counts.set(log.fuel, (counts.get(log.fuel) ?? 0) + 1))
  const fuel = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]

  return {
    fuel,
    logs: refuels
      .filter((log) => log.fuel === fuel)
      .sort((a, b) => a.date.localeCompare(b.date) || a.odometer - b.odometer),
  }
}
