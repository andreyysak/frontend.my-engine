import type { KpiIconKey } from '@shared/types'
import type { ComponentType } from 'react'
import { CoinsIcon, GaugeIcon, RoadIcon, WalletIcon } from '@shared/components/ui/icons.tsx'

export const KPI_ICONS: Record<KpiIconKey, ComponentType> = {
  wallet: WalletIcon,
  gauge: GaugeIcon,
  road: RoadIcon,
  coins: CoinsIcon,
}
