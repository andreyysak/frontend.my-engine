import './index.scss'
import type { FC } from 'react'
import { CAR_TYPE_LABELS } from '@shared/types'
import type { CarType } from '@shared/types'
import type { CarFilters, CarTypeFilter } from '@/features/garage/utils/filter-cars.ts'
import { CoreInput } from '@shared/components/ui/core-input'
import { SegmentedControl } from '@shared/components/ui/segmented-control'
import type { SegmentedOption } from '@shared/components/ui/segmented-control'
import { SearchIcon } from '@shared/components/ui/icons.tsx'

const TYPE_OPTIONS: SegmentedOption<CarTypeFilter>[] = [
  { value: 'all', label: 'All' },
  ...(Object.keys(CAR_TYPE_LABELS) as CarType[]).map((type) => ({
    value: type,
    label: CAR_TYPE_LABELS[type],
  })),
]

interface Props {
  filters: CarFilters
  onTypeChange: (type: CarTypeFilter) => void
  onQueryChange: (query: string) => void
}

export const GarageFilters: FC<Props> = ({ filters, onTypeChange, onQueryChange }) => {
  return (
    <div className="garage-filters">
      <div className="garage-filters__type-scroll">
        <SegmentedControl
          className="garage-filters__type"
          options={TYPE_OPTIONS}
          value={filters.type}
          onChange={onTypeChange}
        />
      </div>
      <CoreInput
        className="garage-filters__search"
        type="search"
        icon={<SearchIcon />}
        placeholder="Search by brand or model"
        aria-label="Search cars"
        value={filters.query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </div>
  )
}
