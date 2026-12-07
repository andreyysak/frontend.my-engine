import './index.scss'
import type { FC, ReactNode } from 'react'
import type { Car } from '@shared/types'
import { CarSpecs } from '@/features/garage/components/car-specs'
import type { CarTab } from '@/features/garage/hooks/use-car-tab.ts'
import { useCarTab } from '@/features/garage/hooks/use-car-tab.ts'
import { EmptyState } from '@shared/components/ui/empty-state'
import { FuelIcon, MaintenanceIcon, RoadIcon } from '@shared/components/ui/icons.tsx'
import { Tabs } from '@shared/components/ui/tabs'
import type { TabItem } from '@shared/components/ui/tabs'

const TAB_ITEMS: TabItem<CarTab>[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'fuel', label: 'Fuel' },
  { value: 'trips', label: 'Trips' },
]

const PLACEHOLDERS = {
  maintenance: { icon: <MaintenanceIcon />, title: 'Maintenance history' },
  fuel: { icon: <FuelIcon />, title: 'Fuel log' },
  trips: { icon: <RoadIcon />, title: 'Trips' },
}

interface Props {
  car: Car
  panels?: Partial<Record<Exclude<CarTab, 'overview'>, ReactNode>>
}

export const CarTabs: FC<Props> = ({ car, panels }) => {
  const { tab, setTab } = useCarTab()

  return (
    <Tabs
      className="car-tabs"
      items={TAB_ITEMS}
      value={tab}
      onChange={setTab}
      aria-label="Car sections"
    >
      {tab === 'overview' ? (
        <CarSpecs car={car} />
      ) : panels?.[tab] ? (
        panels[tab]
      ) : (
        <EmptyState
          size="sm"
          icon={PLACEHOLDERS[tab].icon}
          title={PLACEHOLDERS[tab].title}
          description="This section is coming soon"
        />
      )}
    </Tabs>
  )
}
