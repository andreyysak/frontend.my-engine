import './index.scss'
import type { FC } from 'react'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { getCarTitle } from '@/features/cars'
import type { UpcomingMaintenance } from '@/features/analytics/services/analytics.services.ts'
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_VARIANT } from '@shared/utils/reminder-due.ts'
import { Badge } from '@shared/components/ui/badge'
import { ProgressBar } from '@shared/components/ui/progress-bar'

const formatNumber = (value: number) => Math.abs(value).toLocaleString('uk-UA')

const formatRemaining = ({ remainingDistance, remainingDays }: UpcomingMaintenance) => {
  const parts: string[] = []

  if (remainingDistance !== undefined) {
    parts.push(
      remainingDistance > 0
        ? `${formatNumber(remainingDistance)} km left`
        : `${formatNumber(remainingDistance)} km overdue`,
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
  data: UpcomingMaintenance
  showCar?: boolean
}

export const AnalyticsMaintenance: FC<Props> = ({ data, showCar = false }) => {
  const title = MAINTENANCE_TYPE_LABELS[data.type]
  const variant = REMINDER_STATUS_VARIANT[data.status]

  return (
    <li className="analytics-maintenance">
      <div className="analytics-maintenance__header">
        <div className="analytics-maintenance__heading">
          <span className="analytics-maintenance__title">{title}</span>
          {showCar && <span className="analytics-maintenance__car">{getCarTitle(data.car)}</span>}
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
      <span className="analytics-maintenance__remaining">{formatRemaining(data)}</span>
    </li>
  )
}
