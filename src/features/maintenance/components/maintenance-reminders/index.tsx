import './index.scss'
import type { FC } from 'react'
import { cx } from '@shared/utils/cx'
import { ReminderRow, useRemindersDue } from '@/features/cars'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Skeleton } from '@shared/components/ui/skeleton'
import { CheckCircleIcon } from '@shared/components/ui/icons.tsx'

const SKELETON_ROWS = 4

interface Props {
  carId: string | 'all'
  title?: string
}

export const MaintenanceReminders: FC<Props> = ({ carId, title = 'Scheduled maintenance' }) => {
  const { data: items, isError, isLoading, isPlaceholderData } = useRemindersDue(carId)

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="maintenance-reminders__loading">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} variant="text" lines={2} />
          ))}
        </div>
      )
    }

    if (isError) {
      return <p className="maintenance-reminders__error">Failed to load maintenance</p>
    }

    if (!items?.length) {
      return (
        <EmptyState
          size="sm"
          icon={<CheckCircleIcon />}
          title="Nothing scheduled"
          description="Add a service record with an interval to get reminders"
        />
      )
    }

    return (
      <ul className="maintenance-reminders__list">
        {items.map((item) => (
          <li key={item.reminderId} className="maintenance-reminders__item">
            <ReminderRow data={item} showCar={carId === 'all'} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Card
      className={cx('maintenance-reminders', isPlaceholderData && 'maintenance-reminders--stale')}
      title={title}
      description={items?.length ? `${items.length} items, most urgent first` : undefined}
    >
      {renderContent()}
    </Card>
  )
}
