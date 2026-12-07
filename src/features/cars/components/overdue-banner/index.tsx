import './index.scss'
import type { FC } from 'react'
import { Link } from 'react-router'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { useRemindersDue } from '@/features/cars/queries/cars.queries.ts'
import type { CarReminderDue } from '@/features/cars/services/reminders-due.service.ts'
import { AlertIcon, ChevronRightIcon } from '@shared/components/ui/icons.tsx'

const MAX_LISTED = 3

const describe = (item: CarReminderDue, showCar: boolean) =>
  showCar
    ? `${MAINTENANCE_TYPE_LABELS[item.type]} (${item.car.brand} ${item.car.model})`
    : MAINTENANCE_TYPE_LABELS[item.type]

interface Props {
  carId: string | 'all'
  className?: string
}

export const OverdueBanner: FC<Props> = ({ carId, className }) => {
  const { data } = useRemindersDue(carId)
  const remindersEnabled = useSettingsStore((state) => state.remindersEnabled)
  const overdue = data?.filter((item) => item.status === 'overdue') ?? []

  if (!remindersEnabled || overdue.length === 0) return null

  const carIds = new Set(overdue.map((item) => item.carId))
  const targetCar = carId !== 'all' ? carId : carIds.size === 1 ? overdue[0].carId : null
  const showCar = carId === 'all' && carIds.size > 1
  const listed = overdue.slice(0, MAX_LISTED).map((item) => describe(item, showCar))
  const rest = overdue.length - listed.length
  const title =
    overdue.length === 1
      ? '1 maintenance item is overdue'
      : `${overdue.length} maintenance items are overdue`

  return (
    <Link
      className={cx('overdue-banner', className)}
      to={targetCar ? `/maintenance?car=${targetCar}` : '/maintenance'}
    >
      <span className="overdue-banner__icon" aria-hidden="true">
        <AlertIcon />
      </span>
      <span className="overdue-banner__text">
        <span className="overdue-banner__title">{title}</span>
        <span className="overdue-banner__list">
          {listed.join(', ')}
          {rest > 0 && ` and ${rest} more`}
        </span>
      </span>
      <span className="overdue-banner__chevron" aria-hidden="true">
        <ChevronRightIcon />
      </span>
    </Link>
  )
}
