import './index.scss'
import { useMemo } from 'react'
import type { FC } from 'react'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { formatCurrency, formatDate, formatNumber } from '@shared/utils/format.ts'
import { getCarTitle } from '@/features/cars'
import type { MaintenanceRecord } from '@/features/maintenance/queries/maintenance.queries.ts'
import { useMaintenanceHistory } from '@/features/maintenance/queries/maintenance.queries.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Table } from '@shared/components/ui/table'
import type { TableColumn } from '@shared/components/ui/table'
import { MaintenanceIcon } from '@shared/components/ui/icons.tsx'

const getWorks = (record: MaintenanceRecord) =>
  record.items.map((item) => MAINTENANCE_TYPE_LABELS[item.type]).join(', ')

interface Props {
  carId: string | 'all'
}

export const MaintenanceHistory: FC<Props> = ({ carId }) => {
  const { data: records, isLoading, isError, isPlaceholderData } = useMaintenanceHistory(carId)

  const columns = useMemo<TableColumn<MaintenanceRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        width: 130,
        render: (row) => <time dateTime={row.date}>{formatDate(row.date)}</time>,
      },
      ...(carId === 'all'
        ? [
            {
              key: 'car',
              header: 'Car',
              render: (row: MaintenanceRecord) => getCarTitle(row.car),
            },
          ]
        : []),
      {
        key: 'works',
        header: 'Works',
        render: (row) => (
          <span className="maintenance-history__works">
            <span className="maintenance-history__works-list">{getWorks(row)}</span>
            {row.note && <span className="maintenance-history__note">{row.note}</span>}
          </span>
        ),
      },
      {
        key: 'odometer',
        header: 'Odometer',
        align: 'right',
        render: (row) => `${formatNumber(row.odometer)} km`,
      },
      {
        key: 'cost',
        header: 'Cost',
        align: 'right',
        render: (row) => (row.totalCost !== undefined ? formatCurrency(row.totalCost) : '—'),
      },
    ],
    [carId],
  )

  return (
    <Card
      className={cx('maintenance-history', isPlaceholderData && 'maintenance-history--stale')}
      title="Service history"
      description={records?.length ? `${records.length} records, newest first` : undefined}
    >
      {isError ? (
        <p className="maintenance-history__error">Failed to load service history</p>
      ) : (
        <Table
          columns={columns}
          data={records ?? []}
          rowKey={(row) => row.id}
          loading={isLoading}
          caption="Service history"
          empty={
            <EmptyState
              size="sm"
              icon={<MaintenanceIcon />}
              title="No service records yet"
              description="Completed maintenance will appear here"
            />
          }
        />
      )}
    </Card>
  )
}
