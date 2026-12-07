import './index.scss'
import { useMemo } from 'react'
import {
  FuelFilters,
  FuelLogTable,
  filterByRange,
  useFuelFilters,
  useFuelRecords,
} from '@/features/fuel'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { PageHeader } from '@shared/components/ui/page-header'
import { SearchIcon } from '@shared/components/ui/icons.tsx'

export const FuelPage = () => {
  const filters = useFuelFilters()
  const { data, isLoading, isError, isPlaceholderData } = useFuelRecords(filters.carId)
  const records = useMemo(() => filterByRange(data ?? [], filters.range), [data, filters.range])

  return (
    <section className="fuel">
      <PageHeader title="Fuel" description="Refuels, charging and consumption" />
      <FuelFilters filters={filters} />
      {isError ? (
        <p className="fuel__error">Failed to load the fuel log</p>
      ) : (
        <FuelLogTable
          records={records}
          loading={isLoading}
          stale={isPlaceholderData}
          showCar={filters.carId === 'all'}
          empty={
            filters.isFiltered && data?.length ? (
              <EmptyState
                size="sm"
                icon={<SearchIcon />}
                title="Nothing matches the filters"
                description="Try another car or a longer period"
                action={
                  <CoreButton variant="secondary" size="sm" onClick={filters.reset}>
                    Reset filters
                  </CoreButton>
                }
              />
            ) : undefined
          }
        />
      )}
    </section>
  )
}
