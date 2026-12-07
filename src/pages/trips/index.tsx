import './index.scss'
import { useState } from 'react'
import { CarSelect } from '@/features/cars'
import {
  TripDetailsModal,
  TripFormModal,
  TripLogTable,
  useTripRecords,
  useTripsCar,
} from '@/features/trips'
import type { TripRecord } from '@/features/trips'
import { CoreButton } from '@shared/components/ui/core-button'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon } from '@shared/components/ui/icons.tsx'

export const TripsPage = () => {
  const { carId, setCarId } = useTripsCar()
  const { data: records, isLoading, isError, isPlaceholderData } = useTripRecords(carId)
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
      {isError ? (
        <p className="trips__error">Failed to load trips</p>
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
