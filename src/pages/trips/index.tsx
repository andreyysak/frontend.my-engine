import './index.scss'
import { useMemo, useState } from 'react'
import { cx } from '@shared/utils/cx'
import { toIsoDate } from '@shared/utils/format.ts'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { AnalyticsKpi } from '@/features/analytics'
import { CarSelect } from '@/features/cars'
import {
  TripDetailsModal,
  TripFormModal,
  TripLogTable,
  TripMileageChart,
  getLocaleFirstDay,
  getTripKpis,
  useTripRecords,
  useTripsCar,
} from '@/features/trips'
import type { TripRecord } from '@/features/trips'
import { CoreButton } from '@shared/components/ui/core-button'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'
import { Skeleton } from '@shared/components/ui/skeleton'

export const TripsPage = () => {
  const { carId, setCarId } = useTripsCar()
  const {
    data: records,
    isLoading,
    isError,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useTripRecords(carId)
  const distanceUnit = useSettingsStore((state) => state.distanceUnit)
  const kpis = useMemo(
    () => getTripKpis(records ?? [], toIsoDate(), getLocaleFirstDay('uk-UA'), distanceUnit),
    [records, distanceUnit],
  )
  const [isFormOpen, setFormOpen] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null)

  return (
    <section className="trips">
      <PageHeader
        title="Trips"
        description="Where and how much you drive"
        actions={
          <CoreButton icon={<PlusIcon />} onClick={() => setFormOpen(true)}>
            Add trip
          </CoreButton>
        }
      />
      <CarSelect
        className="trips__car-select"
        includeAll
        value={carId}
        onChange={setCarId}
        aria-label="Filter by car"
      />
      {isLoading && (
        <div className="trips__stats" aria-busy="true" aria-label="Loading statistics">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="trips__stats-skeleton" height={78} />
          ))}
        </div>
      )}
      {!isLoading && !isError && (
        <div className={cx('trips__stats', isPlaceholderData && 'trips__stats--stale')}>
          {kpis.map((kpi) => (
            <AnalyticsKpi key={kpi.id} data={kpi} />
          ))}
        </div>
      )}
      {!isLoading && !isError && <TripMileageChart trips={records ?? []} />}
      {isError ? (
        <ErrorState
          size="md"
          title="Failed to load trips"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : (
        <TripLogTable
          records={records ?? []}
          loading={isLoading}
          stale={isPlaceholderData}
          showCar={carId === 'all'}
          onSelect={setSelectedTrip}
        />
      )}
      <TripDetailsModal trip={selectedTrip} onClose={() => setSelectedTrip(null)} />
      <TripFormModal
        open={isFormOpen}
        onClose={() => setFormOpen(false)}
        carId={carId === 'all' ? undefined : carId}
      />
    </section>
  )
}
