import './index.scss'
import type { FC } from 'react'
import { toIsoDate } from '@shared/utils/format.ts'
import { CarSelect } from '@/features/cars'
import type { FuelFiltersState } from '@/features/fuel/hooks/use-fuel-filters.ts'
import { FUEL_PERIODS, FUEL_PERIOD_LABELS } from '@/features/fuel/model/fuel-filters.ts'
import { DatePicker } from '@shared/components/ui/date-picker'
import { SegmentedControl } from '@shared/components/ui/segmented-control'

const PERIOD_OPTIONS = FUEL_PERIODS.map((value) => ({ value, label: FUEL_PERIOD_LABELS[value] }))

interface Props {
  filters: FuelFiltersState
}

export const FuelFilters: FC<Props> = ({ filters }) => {
  const today = toIsoDate()

  return (
    <div className="fuel-filters">
      <CarSelect
        className="fuel-filters__car"
        includeAll
        value={filters.carId}
        onChange={filters.setCarId}
        aria-label="Filter by car"
      />
      <div className="fuel-filters__period-scroll">
        <SegmentedControl
          className="fuel-filters__period"
          size="sm"
          options={PERIOD_OPTIONS}
          value={filters.period}
          onChange={filters.setPeriod}
          aria-label="Period"
        />
      </div>
      {filters.period === 'custom' && (
        <div className="fuel-filters__range">
          <DatePicker
            size="sm"
            aria-label="From"
            max={filters.to || today}
            value={filters.from}
            onChange={filters.setFrom}
          />
          <span className="fuel-filters__dash" aria-hidden="true">
            –
          </span>
          <DatePicker
            size="sm"
            aria-label="To"
            min={filters.from || undefined}
            max={today}
            value={filters.to}
            onChange={filters.setTo}
          />
        </div>
      )}
    </div>
  )
}
