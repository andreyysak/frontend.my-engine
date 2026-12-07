import './index.scss'
import { useMemo } from 'react'
import type { FC, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import {
  formatCurrency,
  formatDate,
  formatDistance,
  formatMoney,
  formatNumber,
  formatPricePerVolume,
  formatVolume,
} from '@shared/utils/format.ts'
import { getCarTitle } from '@/features/cars'
import type { FuelRecord } from '@/features/fuel/queries/fuel.queries.ts'
import { Badge } from '@shared/components/ui/badge'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Table } from '@shared/components/ui/table'
import type { TableColumn } from '@shared/components/ui/table'
import { FuelIcon } from '@shared/components/ui/icons.tsx'

const getAmount = (record: FuelRecord) =>
  record.kind === 'refuel' ? formatVolume(record.liters) : `${formatNumber(record.kwh, 2)} kWh`

const getUnitPrice = (record: FuelRecord) =>
  record.kind === 'refuel'
    ? formatPricePerVolume(record.pricePerLiter)
    : `${formatMoney(formatNumber(record.pricePerKwh, 2))}/kWh`

interface Props {
  records: FuelRecord[]
  loading?: boolean
  stale?: boolean
  showCar?: boolean
  empty?: ReactNode
}

export const FuelLogTable: FC<Props> = ({
  records,
  loading = false,
  stale = false,
  showCar = false,
  empty,
}) => {
  const columns = useMemo<TableColumn<FuelRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        width: 130,
        render: (row) => <time dateTime={row.date}>{formatDate(row.date)}</time>,
      },
      ...(showCar
        ? [{ key: 'car', header: 'Car', render: (row: FuelRecord) => getCarTitle(row.car) }]
        : []),
      {
        key: 'amount',
        header: 'Amount',
        align: 'right',
        render: (row) => (
          <span className="fuel-log-table__amount">
            {getAmount(row)}
            {row.kind === 'refuel' && row.isFullTank && (
              <Badge size="sm" variant="accent">
                Full
              </Badge>
            )}
          </span>
        ),
      },
      { key: 'price', header: 'Price', align: 'right', render: getUnitPrice },
      {
        key: 'total',
        header: 'Total',
        align: 'right',
        render: (row) => formatCurrency(row.totalCost),
      },
      {
        key: 'odometer',
        header: 'Odometer',
        align: 'right',
        render: (row) => formatDistance(row.odometer),
      },
      { key: 'station', header: 'Station', render: (row) => row.station ?? '—' },
    ],
    [showCar],
  )

  return (
    <Card
      className={cx('fuel-log-table', stale && 'fuel-log-table--stale')}
      title="Fuel log"
      description={records.length ? `${records.length} records, newest first` : undefined}
    >
      <Table
        columns={columns}
        data={records}
        rowKey={(row) => row.id}
        loading={loading}
        caption="Fuel log"
        empty={
          empty ?? (
            <EmptyState
              size="sm"
              icon={<FuelIcon />}
              title="No refuels yet"
              description="Add your first refuel to start tracking consumption"
            />
          )
        }
      />
    </Card>
  )
}
