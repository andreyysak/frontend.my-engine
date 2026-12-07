import { useMemo } from 'react'
import type { FC } from 'react'
import { useCars } from '@/features/cars/queries/cars.queries.ts'
import { getCarTitle } from '@/features/cars/utils/get-car-title.ts'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'

const ALL_CARS = 'all'

interface Props {
  value: string
  onChange: (value: string) => void
  includeAll?: boolean
  id?: string
  error?: boolean
  className?: string
  'aria-label'?: string
  'aria-describedby'?: string
}

export const CarSelect: FC<Props> = ({ includeAll = false, ...rest }) => {
  const { data: cars, isLoading } = useCars()

  const options = useMemo<SelectOption[]>(
    () => [
      ...(includeAll ? [{ value: ALL_CARS, label: 'All cars' }] : []),
      ...(cars ?? []).map((car) => ({ value: car.id, label: getCarTitle(car) })),
    ],
    [cars, includeAll],
  )

  return <Select {...rest} options={options} disabled={isLoading} placeholder="Select a car" />
}
