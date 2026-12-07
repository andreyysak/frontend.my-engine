import './index.scss'
import { CarSelect } from '@/features/cars'
import { TripLogTable, useTripRecords, useTripsCar } from '@/features/trips'
import { PageHeader } from '@shared/components/ui/page-header'

export const TripsPage = () => {
  const { carId, setCarId } = useTripsCar()
  const { data: records, isLoading, isError, isPlaceholderData } = useTripRecords(carId)

  return (
    <section className="trips">
      <PageHeader title="Trips" description="Where and how much you drive" />
      <CarSelect
        className="trips__car-select"
        includeAll
        value={carId}
        onChange={setCarId}
        aria-label="Filter by car"
      />
      {isError ? (
        <p className="trips__error">Failed to load trips</p>
      ) : (
        <TripLogTable
          records={records ?? []}
          loading={isLoading}
          stale={isPlaceholderData}
          showCar={carId === 'all'}
        />
      )}
    </section>
  )
}
