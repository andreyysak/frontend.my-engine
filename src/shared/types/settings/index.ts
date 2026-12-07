export type DistanceUnit = 'km' | 'mi'

export type VolumeUnit = 'l' | 'gal'

export type Currency = 'UAH' | 'USD' | 'EUR'

export interface AppSettings {
  distanceUnit: DistanceUnit
  volumeUnit: VolumeUnit
  currency: Currency
  remindersEnabled: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  distanceUnit: 'km',
  volumeUnit: 'l',
  currency: 'UAH',
  remindersEnabled: true,
}

export const DISTANCE_UNIT_LABELS: Record<DistanceUnit, string> = {
  km: 'Kilometers',
  mi: 'Miles',
}

export const VOLUME_UNIT_LABELS: Record<VolumeUnit, string> = {
  l: 'Liters',
  gal: 'Gallons (US)',
}

export const CURRENCY_LABELS: Record<Currency, string> = {
  UAH: 'Ukrainian hryvnia, ₴',
  USD: 'US dollar, $',
  EUR: 'Euro, €',
}
