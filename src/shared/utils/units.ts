import type { Currency, DistanceUnit, VolumeUnit } from '@shared/types'

export const KM_PER_MILE = 1.609344
export const LITERS_PER_GALLON = 3.785411784

export const DISTANCE_UNIT_SHORT: Record<DistanceUnit, string> = { km: 'km', mi: 'mi' }

export const VOLUME_UNIT_SHORT: Record<VolumeUnit, string> = { l: 'L', gal: 'gal' }

export const CURRENCY_SYMBOLS: Record<Currency, string> = { UAH: '₴', USD: '$', EUR: '€' }

export const toDistance = (km: number, unit: DistanceUnit) =>
  unit === 'mi' ? km / KM_PER_MILE : km

export const toVolume = (liters: number, unit: VolumeUnit) =>
  unit === 'gal' ? liters / LITERS_PER_GALLON : liters

export const toPricePerVolume = (pricePerLiter: number, unit: VolumeUnit) =>
  unit === 'gal' ? pricePerLiter * LITERS_PER_GALLON : pricePerLiter

export const isMpg = (distance: DistanceUnit, volume: VolumeUnit) =>
  distance === 'mi' && volume === 'gal'

export const toConsumption = (
  litersPer100Km: number,
  distance: DistanceUnit,
  volume: VolumeUnit,
) => {
  if (litersPer100Km <= 0) return 0
  if (isMpg(distance, volume)) return (100 * LITERS_PER_GALLON) / (litersPer100Km * KM_PER_MILE)
  return toVolume(litersPer100Km, volume) * (distance === 'mi' ? KM_PER_MILE : 1)
}

export const getConsumptionUnit = (distance: DistanceUnit, volume: VolumeUnit) =>
  isMpg(distance, volume)
    ? 'mpg'
    : `${VOLUME_UNIT_SHORT[volume]}/100 ${DISTANCE_UNIT_SHORT[distance]}`
