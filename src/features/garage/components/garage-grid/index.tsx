import './index.scss'
import { useMemo } from 'react'
import type { FC } from 'react'
import type { Car } from '@shared/types'
import type { CarReminderDue } from '@/features/cars'
import { useRemindersDue } from '@/features/cars'
import { CarCard } from '@/features/garage/components/car-card'
import { Card } from '@shared/components/ui/card'
import { Skeleton } from '@shared/components/ui/skeleton'

interface Props {
  cars: Car[]
}

export const GarageGrid: FC<Props> = ({ cars }) => {
  const { data: reminders, isLoading } = useRemindersDue('all')

  const nextByCar = useMemo(() => {
    const map = new Map<string, CarReminderDue>()
    reminders?.forEach((reminder) => {
      if (!map.has(reminder.carId)) map.set(reminder.carId, reminder)
    })
    return map
  }, [reminders])

  return (
    <ul className="garage-grid">
      {cars.map((car) => (
        <li key={car.id} className="garage-grid__item">
          <CarCard car={car} nextMaintenance={nextByCar.get(car.id)} remindersLoading={isLoading} />
        </li>
      ))}
    </ul>
  )
}

const SKELETON_COUNT = 3

export const GarageGridSkeleton = () => {
  return (
    <ul className="garage-grid" aria-busy="true" aria-label="Loading cars">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index} className="garage-grid__item">
          <Card className="garage-grid__skeleton">
            <div className="garage-grid__skeleton-top">
              <Skeleton className="garage-grid__skeleton-icon" width={44} height={44} />
              <Skeleton className="garage-grid__skeleton-text" variant="text" lines={2} />
            </div>
            <div className="garage-grid__skeleton-bottom">
              <Skeleton width={96} height={24} />
              <Skeleton width={120} height={20} />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
