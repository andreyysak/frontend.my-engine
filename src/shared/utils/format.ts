import { useSettingsStore } from '@shared/store/settings.store.ts'
import {
  CURRENCY_SYMBOLS,
  DISTANCE_UNIT_SHORT,
  VOLUME_UNIT_SHORT,
  getConsumptionUnit,
  toConsumption,
  toDistance,
  toPricePerVolume,
  toVolume,
} from '@shared/utils/units.ts'

const NUMBER_LOCALE = 'uk-UA'
const DATE_LOCALE = 'en'

export const formatNumber = (value: number, maximumFractionDigits = 0) =>
  value.toLocaleString(NUMBER_LOCALE, { maximumFractionDigits })

const settings = () => useSettingsStore.getState()

export const getCurrencySymbol = () => CURRENCY_SYMBOLS[settings().currency]

export const formatMoney = (value: string) => {
  const symbol = getCurrencySymbol()
  return settings().currency === 'USD' ? `${symbol}${value}` : `${value} ${symbol}`
}

export const formatCurrency = (value: number, maximumFractionDigits = 0) =>
  formatMoney(formatNumber(value, maximumFractionDigits))

export const getDistanceUnit = () => DISTANCE_UNIT_SHORT[settings().distanceUnit]

export const getVolumeUnit = () => VOLUME_UNIT_SHORT[settings().volumeUnit]

export const convertDistance = (km: number) => toDistance(km, settings().distanceUnit)

export const formatDistance = (km: number, maximumFractionDigits = 0) =>
  `${formatNumber(convertDistance(km), maximumFractionDigits)} ${getDistanceUnit()}`

export const formatSpeed = (kmPerHour: number) =>
  `${formatNumber(convertDistance(kmPerHour))} ${getDistanceUnit()}/h`

export const formatVolume = (liters: number, maximumFractionDigits = 2) =>
  `${formatNumber(toVolume(liters, settings().volumeUnit), maximumFractionDigits)} ${getVolumeUnit()}`

export const convertPricePerVolume = (pricePerLiter: number) =>
  toPricePerVolume(pricePerLiter, settings().volumeUnit)

export const getPricePerVolumeUnit = () => `${getCurrencySymbol()}/${getVolumeUnit()}`

export const formatPricePerVolume = (pricePerLiter: number) =>
  `${formatNumber(convertPricePerVolume(pricePerLiter), 2)} ${getPricePerVolumeUnit()}`

export const convertConsumption = (litersPer100Km: number) =>
  toConsumption(litersPer100Km, settings().distanceUnit, settings().volumeUnit)

export const getConsumptionLabel = () =>
  getConsumptionUnit(settings().distanceUnit, settings().volumeUnit)

export const formatConsumption = (litersPer100Km: number) =>
  `${formatNumber(convertConsumption(litersPer100Km), 1)} ${getConsumptionLabel()}`

const toDate = (date: string) => new Date(`${date}T00:00:00`)

export const formatShortDate = (date: string) =>
  toDate(date).toLocaleString(DATE_LOCALE, { day: 'numeric', month: 'short' })

export const formatDate = (date: string) =>
  toDate(date).toLocaleString(DATE_LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })

export const toIsoDate = (date: Date = new Date()) => {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export const formatDuration = (minutes: number) => {
  const total = Math.max(0, Math.round(minutes))
  const hours = Math.floor(total / 60)
  const rest = total % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
