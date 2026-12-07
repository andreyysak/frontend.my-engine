import type { KeyboardEvent, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Skeleton } from '@shared/components/ui/skeleton'
import './index.scss'

export type TableColumn<T> = {
  key: string
  header: ReactNode
  render?: (row: T) => ReactNode
  accessor?: keyof T
  align?: 'left' | 'center' | 'right'
  width?: string | number
}

type Props<T> = {
  columns: TableColumn<T>[]
  data: T[]
  rowKey: (row: T) => string | number
  onRowClick?: (row: T) => void
  loading?: boolean
  loadingRows?: number
  empty?: ReactNode
  caption?: string
  className?: string
}

export const Table = <T,>({
  columns,
  data,
  rowKey,
  onRowClick,
  loading = false,
  loadingRows = 4,
  empty,
  caption,
  className,
}: Props<T>) => {
  const renderCell = (column: TableColumn<T>, row: T) => {
    if (column.render) return column.render(row)
    if (column.accessor) return String(row[column.accessor] ?? '')
    return null
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onRowClick?.(row)
    }
  }

  return (
    <div className={cx('table', className)}>
      <div className="table__scroll">
        <table className="table__element" aria-busy={loading || undefined}>
          {caption && <caption className="table__caption">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cx('table__head', `table__cell--${column.align ?? 'left'}`)}
                  style={{ width: column.width }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: loadingRows }, (_, index) => (
                <tr key={`skeleton-${index}`} className="table__row">
                  {columns.map((column) => (
                    <td key={column.key} className="table__cell">
                      <Skeleton variant="text" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={cx('table__row', onRowClick && 'table__row--clickable')}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (event) => onRowKeyDown(event, row) : undefined}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx('table__cell', `table__cell--${column.align ?? 'left'}`)}
                    >
                      {renderCell(column, row)}
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="table__empty">
                  {empty ?? <EmptyState size="sm" title="No data yet" />}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
