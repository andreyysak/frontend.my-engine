import './index.scss'
import { useMemo } from 'react'
import type { FC } from 'react'
import { getCarTitle, useCars } from '@/features/cars'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'

const ALL_CARS_OPTION: SelectOption = { value: 'all', label: 'All cars' }

export const AnalyticsCarSelect: FC = () => {
  const { data: cars, isLoading } = useCars()
  const carId = useAnalyticsStore((state) => state.carId)
  const setCarId = useAnalyticsStore((state) => state.setCarId)

  const options = useMemo<SelectOption[]>(
    () => [
      ALL_CARS_OPTION,
      ...(cars ?? []).map((car) => ({
        value: car.id,
        label: getCarTitle(car),
      })),
    ],
    [cars],
  )

  return (
    <Select
      className="analytics-car-select"
      options={options}
      value={carId}
      onChange={setCarId}
      disabled={isLoading}
      aria-label="Car for analytics"
    />
  )
}
