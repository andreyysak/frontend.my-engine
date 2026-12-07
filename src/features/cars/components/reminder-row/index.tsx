import './index.scss'
import type { FC } from 'react'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import type { CarReminderDue } from '@/features/cars/services/reminders-due.service.ts'
import { getCarTitle } from '@/features/cars/utils/get-car-title.ts'
import { cx } from '@shared/utils/cx'
import { formatDistance } from '@shared/utils/format.ts'
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_VARIANT } from '@shared/utils/reminder-due.ts'
import { Badge } from '@shared/components/ui/badge'
import { ProgressBar } from '@shared/components/ui/progress-bar'

const formatNumber = (value: number) => Math.abs(value).toLocaleString('uk-UA')

const formatRemaining = ({ remainingDistance, remainingDays }: CarReminderDue) => {
  const parts: string[] = []

  if (remainingDistance !== undefined) {
    parts.push(
      remainingDistance > 0
        ? `${formatDistance(remainingDistance)} left`
        : `${formatDistance(Math.abs(remainingDistance))} overdue`,
    )
  }

  if (remainingDays !== undefined) {
    parts.push(
      remainingDays > 0
        ? `${formatNumber(remainingDays)} days left`
        : `${formatNumber(remainingDays)} days overdue`,
    )
  }

  return parts.length > 0 ? parts.join(' · ') : 'No service records'
}

interface Props {
  data: CarReminderDue
  showCar?: boolean
  className?: string
}

export const ReminderRow: FC<Props> = ({ data, showCar = false, className }) => {
  const title = MAINTENANCE_TYPE_LABELS[data.type]
  const variant = REMINDER_STATUS_VARIANT[data.status]

  return (
    <div className={cx('reminder-row', `reminder-row--${data.status}`, className)}>
      <div className="reminder-row__header">
        <div className="reminder-row__heading">
          <span className="reminder-row__title" title={title}>
            {title}
          </span>
          {showCar && <span className="reminder-row__car">{getCarTitle(data.car)}</span>}
        </div>
        <Badge variant={variant} size="sm" dot>
          {REMINDER_STATUS_LABELS[data.status]}
        </Badge>
      </div>
      <ProgressBar
        value={Math.round(data.progress * 100)}
        status={variant}
        size="sm"
        aria-label={`${title}: interval used`}
      />
      <span className="reminder-row__remaining">{formatRemaining(data)}</span>
    </div>
  )
}
