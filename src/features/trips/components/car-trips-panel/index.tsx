import './index.scss'
import { useState } from 'react'
import type { FC } from 'react'
import { TripDetailsModal } from '@/features/trips/components/trip-details-modal'
import { TripFormModal } from '@/features/trips/components/trip-form-modal'
import { TripLogTable } from '@/features/trips/components/trip-log-table'
import type { TripRecord } from '@/features/trips/queries/trips.queries.ts'
import { useTripRecords } from '@/features/trips/queries/trips.queries.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { ErrorState } from '@shared/components/ui/error-state'
import { PlusIcon } from '@shared/components/ui/icons.tsx'

interface Props {
  carId: string
}

export const CarTripsPanel: FC<Props> = ({ carId }) => {
  const { data, isLoading, isError, isFetching, refetch } = useTripRecords(carId)
  const [isFormOpen, setFormOpen] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null)

  return (
    <div className="car-trips-panel">
      <CoreButton
        className="car-trips-panel__add"
        variant="secondary"
        icon={<PlusIcon />}
        onClick={() => setFormOpen(true)}
      >
        Add trip
      </CoreButton>
      {isError ? (
        <ErrorState title="Failed to load trips" onRetry={() => refetch()} retrying={isFetching} />
      ) : (
        <TripLogTable records={data ?? []} loading={isLoading} onSelect={setSelectedTrip} />
      )}
      <TripDetailsModal trip={selectedTrip} onClose={() => setSelectedTrip(null)} />
      <TripFormModal open={isFormOpen} onClose={() => setFormOpen(false)} carId={carId} />
    </div>
  )
}
