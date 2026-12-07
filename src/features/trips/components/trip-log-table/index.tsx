import './index.scss'
import { useMemo } from 'react'
import type { FC } from 'react'
import { cx } from '@shared/utils/cx'
import { formatDate, formatDuration, formatNumber } from '@shared/utils/format.ts'
import { getCarTitle } from '@/features/cars'
import type { TripRecord } from '@/features/trips/queries/trips.queries.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Table } from '@shared/components/ui/table'
import type { TableColumn } from '@shared/components/ui/table'
import { RoadIcon } from '@shared/components/ui/icons.tsx'

interface Props {
  records: TripRecord[]
  loading?: boolean
  stale?: boolean
  showCar?: boolean
  onSelect?: (trip: TripRecord) => void
}

export const TripLogTable: FC<Props> = ({
  records,
  loading = false,
  stale = false,
  showCar = false,
  onSelect,
}) => {
  const columns = useMemo<TableColumn<TripRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        width: 130,
        render: (row) => <time dateTime={row.date}>{formatDate(row.date)}</time>,
      },
      ...(showCar
        ? [{ key: 'car', header: 'Car', render: (row: TripRecord) => getCarTitle(row.car) }]
        : []),
      {
        key: 'route',
        header: 'Route',
        render: (row) => (
          <span className="trip-log-table__route">
            {row.from}
            <span className="trip-log-table__arrow" aria-label="to">
              →
            </span>
            {row.to}
          </span>
        ),
      },
      {
        key: 'distance',
        header: 'Distance',
        align: 'right',
        render: (row) => `${formatNumber(row.distance)} km`,
      },
      {
        key: 'duration',
        header: 'Duration',
        align: 'right',
        render: (row) => (row.duration ? formatDuration(row.duration) : '—'),
      },
    ],
    [showCar],
  )

  return (
    <Card
      className={cx('trip-log-table', stale && 'trip-log-table--stale')}
      title="Trips"
      description={records.length ? `${records.length} trips, newest first` : undefined}
    >
      <Table
        columns={columns}
        data={records}
        rowKey={(row) => row.id}
        loading={loading}
        onRowClick={onSelect}
        caption="Trips"
        empty={
          <EmptyState
            size="sm"
            icon={<RoadIcon />}
            title="No trips yet"
            description="Add a trip to keep track of where you drive"
          />
        }
      />
    </Card>
  )
}
