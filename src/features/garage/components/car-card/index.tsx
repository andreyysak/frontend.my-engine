import './index.scss'
import { convertDistance, formatNumber, getDistanceUnit } from '@shared/utils/format.ts'
import type { FC } from 'react'
import { Link } from 'react-router'
import type { Car } from '@shared/types'
import { GEARBOX_LABELS, MAINTENANCE_TYPE_LABELS, POWERTRAIN_LABELS } from '@shared/types'
import { getCarTitle } from '@/features/cars'
import type { CarReminderDue } from '@/features/cars'
import { CAR_TYPE_COLORS, CAR_TYPE_ICONS } from '@/features/garage/constants.ts'
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_VARIANT } from '@shared/utils/reminder-due.ts'
import { Badge } from '@shared/components/ui/badge'
import { Card } from '@shared/components/ui/card'

interface Props {
  car: Car
  nextMaintenance?: CarReminderDue
  remindersLoading?: boolean
}

export const CarCard: FC<Props> = ({ car, nextMaintenance, remindersLoading = false }) => {
  const Icon = CAR_TYPE_ICONS[car.type]
  const title = getCarTitle(car)

  return (
    <Link className="car-card" to={`/garage/${car.id}`} aria-label={title}>
      <Card className="car-card__card" interactive>
        <div className="car-card__top">
          <span
            className={`car-card__icon car-card__icon--${CAR_TYPE_COLORS[car.type]}`}
            aria-hidden="true"
          >
            <Icon />
          </span>
          <div className="car-card__heading">
            <span className="car-card__title" title={title}>
              {title}
            </span>
            <span className="car-card__subtitle">
              {POWERTRAIN_LABELS[car.engine.powertrain]} ·{' '}
              {GEARBOX_LABELS[car.transmission.gearbox]}
            </span>
          </div>
        </div>
        <div className="car-card__bottom">
          <span className="car-card__mileage">
            {formatNumber(convertDistance(car.mileage))}
            <span className="car-card__unit">{getDistanceUnit()}</span>
          </span>
          {remindersLoading ? null : nextMaintenance ? (
            <Badge
              className="car-card__badge"
              variant={REMINDER_STATUS_VARIANT[nextMaintenance.status]}
              size="sm"
              dot
              title={`Next maintenance: ${MAINTENANCE_TYPE_LABELS[nextMaintenance.type]}`}
            >
              {MAINTENANCE_TYPE_LABELS[nextMaintenance.type]} ·{' '}
              {REMINDER_STATUS_LABELS[nextMaintenance.status]}
            </Badge>
          ) : (
            <Badge className="car-card__badge" size="sm">
              No reminders
            </Badge>
          )}
        </div>
      </Card>
    </Link>
  )
}
