import './index.scss'
import { Link } from 'react-router'
import { cx } from '@shared/utils/cx'
import { ReminderRow, useRemindersDue } from '@/features/cars'
import { UPCOMING_MAINTENANCE_LIMIT } from '@/features/analytics/services/analytics.services.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Skeleton } from '@shared/components/ui/skeleton'
import { CheckCircleIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'

export const AnalyticsMaintenanceReminder = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const { data, isError, isLoading, isPlaceholderData, isFetching, refetch } =
    useRemindersDue(carId)
  const items = data?.slice(0, UPCOMING_MAINTENANCE_LIMIT)

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="analytics-maintenance-reminder__loading">
          {Array.from({ length: UPCOMING_MAINTENANCE_LIMIT }, (_, index) => (
            <Skeleton key={index} variant="text" lines={2} />
          ))}
        </div>
      )
    }

    if (isError) {
      return (
        <ErrorState
          title="Failed to load maintenance"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      )
    }

    if (!items?.length) {
      return (
        <EmptyState
          size="sm"
          icon={<CheckCircleIcon />}
          title="No upcoming maintenance"
          description="Enable reminders to see what's due next"
        />
      )
    }

    return (
      <ul className="analytics-maintenance-reminder__list">
        {items.map((item) => (
          <li key={item.reminderId} className="analytics-maintenance-reminder__item">
            <ReminderRow data={item} showCar={carId === 'all'} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Card
      className={cx(
        'analytics-maintenance-reminder',
        isPlaceholderData && 'analytics-maintenance-reminder--stale',
      )}
      title="Upcoming maintenance"
      actions={
        <Link className="analytics-maintenance-reminder__link" to="/maintenance">
          All
        </Link>
      }
    >
      {renderContent()}
    </Card>
  )
}
