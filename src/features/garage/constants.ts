import type { ComponentType } from 'react'
import type { CarType, PaletteColor } from '@shared/types'
import { CarIcon, MotorcycleIcon, TruckIcon } from '@shared/components/ui/icons.tsx'

export const CAR_TYPE_ICONS: Record<CarType, ComponentType> = {
  car: CarIcon,
  motorcycle: MotorcycleIcon,
  truck: TruckIcon,
}

export const CAR_TYPE_COLORS: Record<CarType, PaletteColor> = {
  car: 'blue',
  motorcycle: 'orange',
  truck: 'indigo',
}
