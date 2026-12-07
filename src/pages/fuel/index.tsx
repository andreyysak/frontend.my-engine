import './index.scss'
import { useMemo, useState } from 'react'
import { toIsoDate } from '@shared/utils/format.ts'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { cx } from '@shared/utils/cx'
import { AnalyticsKpi } from '@/features/analytics'
import {
  FuelConsumptionChart,
  FuelFilters,
  FuelFormModal,
  FuelPriceChart,
  FuelLogTable,
  filterByRange,
  getFuelKpis,
  useFuelFilters,
  useFuelRecords,
} from '@/features/fuel'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon, SearchIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'
import { Skeleton } from '@shared/components/ui/skeleton'

export const FuelPage = () => {
  const filters = useFuelFilters()
  const [isFormOpen, setFormOpen] = useState(false)
  const { data, isLoading, isError, isPlaceholderData, isFetching, refetch } = useFuelRecords(
    filters.carId,
  )
  const records = useMemo(() => filterByRange(data ?? [], filters.range), [data, filters.range])
  const settings = useSettingsStore()
  const kpis = useMemo(() => getFuelKpis(records, toIsoDate(), settings), [records, settings])

  return (
    <section className="fuel">
      <PageHeader
        title="Fuel"
        description="Refuels, charging and consumption"
        actions={
          <CoreButton icon={<PlusIcon />} onClick={() => setFormOpen(true)}>
            Add refuel
          </CoreButton>
        }
      />
      <FuelFilters filters={filters} />
      {isLoading && (
        <div className="fuel__stats" aria-busy="true" aria-label="Loading statistics">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="fuel__stats-skeleton" height={78} />
          ))}
        </div>
      )}
      {!isLoading && !isError && records.length > 0 && (
        <div className={cx('fuel__stats', isPlaceholderData && 'fuel__stats--stale')}>
          {kpis.map((kpi) => (
            <AnalyticsKpi key={kpi.id} data={kpi} />
          ))}
        </div>
      )}
      {!isLoading && !isError && records.length > 0 && (
        <div className="fuel__charts">
          <FuelConsumptionChart records={records} />
          <FuelPriceChart records={records} />
        </div>
      )}
      {isError ? (
        <ErrorState
          size="md"
          title="Failed to load the fuel log"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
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
      <FuelFormModal
        open={isFormOpen}
        onClose={() => setFormOpen(false)}
        carId={filters.carId === 'all' ? undefined : filters.carId}
      />
    </section>
  )
}
