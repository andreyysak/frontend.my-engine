import './index.scss'
import { useMemo } from 'react'
import type { FC } from 'react'
import type { Car } from '@shared/types'
import type { CarReminderDue } from '@/features/cars'
import { useRemindersDue } from '@/features/cars'
import { CarCard } from '@/features/garage/components/car-card'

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
