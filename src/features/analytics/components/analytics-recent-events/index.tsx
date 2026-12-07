import './index.scss'
import type { ReactNode } from 'react'
import type { PaletteColor } from '@shared/types'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { getCarTitle } from '@/features/cars'
import { useRecentEvents } from '@/features/analytics/queries/analytics.queries.ts'
import type { RecentEvent } from '@/features/analytics/services/analytics.services.ts'
import { RECENT_EVENTS_LIMIT } from '@/features/analytics/services/analytics.services.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import {
  formatCurrency,
  formatDistance,
  formatNumber,
  formatShortDate,
  formatVolume,
} from '@shared/utils/format.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { ListItem } from '@shared/components/ui/list-item'
import { Skeleton } from '@shared/components/ui/skeleton'
import { FuelIcon, MaintenanceIcon, RoadIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'

const SKELETON_ROWS = 5

interface EventView {
  icon: ReactNode
  color: PaletteColor
  title: string
  description: string
}

const getEventView = (event: RecentEvent): EventView => {
  if (event.kind === 'fuel') {
    const { data } = event
    const amount =
      data.kind === 'refuel' ? formatVolume(data.liters, 1) : `${formatNumber(data.kwh, 1)} kWh`

    return {
      icon: <FuelIcon />,
      color: 'orange',
      title: data.kind === 'refuel' ? 'Refuel' : 'Charging',
      description: `${amount} · ${formatCurrency(data.totalCost)}`,
    }
  }

  if (event.kind === 'trip') {
    const { data } = event

    return {
      icon: <RoadIcon />,
      color: 'cyan',
      title: `${data.from} → ${data.to}`,
      description: formatDistance(data.distance),
    }
  }

  const { data } = event
  const works = data.items.map((item) => MAINTENANCE_TYPE_LABELS[item.type]).join(', ')

  return {
    icon: <MaintenanceIcon />,
    color: 'blue',
    title: 'Maintenance',
    description:
      data.totalCost !== undefined ? `${works} · ${formatCurrency(data.totalCost)}` : works,
  }
}

export const AnalyticsRecentEvents = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const {
    data: events,
    isError,
    isLoading,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useRecentEvents(carId)

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="analytics-recent-events__loading">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} variant="row" />
          ))}
        </div>
      )
    }

    if (isError) {
      return (
        <ErrorState title="Failed to load events" onRetry={() => refetch()} retrying={isFetching} />
      )
    }

    if (!events?.length) {
      return (
        <EmptyState
          size="sm"
          icon={<RoadIcon />}
          title="No events yet"
          description="Refuels, trips and services will show up here"
        />
      )
    }

    return (
      <ul className="analytics-recent-events__list">
        {events.map((event) => {
          const view = getEventView(event)
          const description =
            carId === 'all' ? `${getCarTitle(event.car)} · ${view.description}` : view.description

          return (
            <li key={`${event.kind}-${event.id}`}>
              <ListItem
                className="analytics-recent-events__item"
                icon={view.icon}
                iconColor={view.color}
                title={view.title}
                description={description}
                value={<time dateTime={event.date}>{formatShortDate(event.date)}</time>}
              />
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <Card
      className={cx(
        'analytics-recent-events',
        isPlaceholderData && 'analytics-recent-events--stale',
      )}
      title="Recent events"
      description={`Last ${RECENT_EVENTS_LIMIT} records`}
    >
      {renderContent()}
    </Card>
  )
}
