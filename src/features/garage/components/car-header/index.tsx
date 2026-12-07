import './index.scss'
import { formatDistance } from '@shared/utils/format.ts'
import { useMemo } from 'react'
import type { FC } from 'react'
import { Link } from 'react-router'
import type { Car } from '@shared/types'
import { CAR_TYPE_LABELS } from '@shared/types'
import { getCarTitle } from '@/features/cars'
import { CAR_TYPE_COLORS, CAR_TYPE_ICONS } from '@/features/garage/constants.ts'
import { Dropdown } from '@shared/components/ui/dropdown'
import type { DropdownItem } from '@shared/components/ui/dropdown'
import { PageHeader } from '@shared/components/ui/page-header'
import { Skeleton } from '@shared/components/ui/skeleton'
import { ChevronRightIcon, EditIcon, TrashIcon } from '@shared/components/ui/icons.tsx'

interface Props {
  car: Car
  onEdit: () => void
  onDelete?: () => void
}

export const CarHeader: FC<Props> = ({ car, onEdit, onDelete }) => {
  const Icon = CAR_TYPE_ICONS[car.type]

  const actions = useMemo<DropdownItem[]>(
    () => [
      { key: 'edit', label: 'Edit', icon: <EditIcon />, onSelect: onEdit },
      ...(onDelete
        ? [
            {
              key: 'delete',
              label: 'Delete',
              icon: <TrashIcon />,
              danger: true,
              onSelect: onDelete,
            },
          ]
        : []),
    ],
    [onEdit, onDelete],
  )

  return (
    <div className="car-header">
      <nav className="car-header__breadcrumbs" aria-label="Breadcrumbs">
        <Link className="car-header__back" to="/garage">
          Garage
        </Link>
        <span className="car-header__separator" aria-hidden="true">
          <ChevronRightIcon />
        </span>
        <span className="car-header__current" aria-current="page">
          {getCarTitle(car)}
        </span>
      </nav>
      <div className="car-header__main">
        <span
          className={`car-header__icon car-header__icon--${CAR_TYPE_COLORS[car.type]}`}
          aria-hidden="true"
        >
          <Icon />
        </span>
        <PageHeader
          className="car-header__page-header"
          title={getCarTitle(car)}
          description={`${CAR_TYPE_LABELS[car.type]} · ${formatDistance(car.mileage)}`}
          actions={<Dropdown items={actions} triggerLabel="Car actions" />}
        />
      </div>
    </div>
  )
}

export const CarHeaderSkeleton = () => {
  return (
    <div className="car-header" aria-busy="true">
      <Skeleton width={160} height={14} />
      <div className="car-header__main">
        <Skeleton className="car-header__icon-skeleton" width={56} height={56} />
        <Skeleton variant="text" lines={2} width={240} />
      </div>
    </div>
  )
}
