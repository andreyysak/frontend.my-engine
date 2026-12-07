import './index.scss'
import type { FC } from 'react'
import { formatDate, formatDistance, formatDuration, formatSpeed } from '@shared/utils/format.ts'
import { getCarTitle } from '@/features/cars'
import type { TripRecord } from '@/features/trips/queries/trips.queries.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { ListGroup, ListItem } from '@shared/components/ui/list-item'
import { Modal } from '@shared/components/ui/modal'

const getAverageSpeed = (trip: TripRecord) =>
  trip.duration ? formatSpeed(trip.distance / (trip.duration / 60)) : '—'

interface Props {
  trip: TripRecord | null
  onClose: () => void
}

export const TripDetailsModal: FC<Props> = ({ trip, onClose }) => {
  if (!trip) return null

  return (
    <Modal
      open
      onClose={onClose}
      title={`${trip.from} → ${trip.to}`}
      description={formatDate(trip.date)}
      footer={
        <CoreButton variant="secondary" onClick={onClose}>
          Close
        </CoreButton>
      }
    >
      <div className="trip-details">
        <ListGroup>
          <ListItem
            title="Car"
            value={getCarTitle(trip.car)}
            to={`/garage/${trip.car.id}`}
            chevron
          />
          <ListItem title="Distance" value={formatDistance(trip.distance)} />
          <ListItem title="Duration" value={trip.duration ? formatDuration(trip.duration) : '—'} />
          <ListItem title="Average speed" value={getAverageSpeed(trip)} />
          <ListItem title="Odometer" value={formatDistance(trip.odometer)} />
        </ListGroup>
        {trip.note && (
          <ListGroup title="Note">
            <p className="trip-details__note">{trip.note}</p>
          </ListGroup>
        )}
      </div>
    </Modal>
  )
}
