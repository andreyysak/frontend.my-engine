import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { CAR_TYPE_LABELS } from '@shared/types'
import type { CarFilters, CarTypeFilter } from '@/features/garage/utils/filter-cars.ts'

const isTypeFilter = (value: string | null): value is CarTypeFilter =>
  value === 'all' || (value !== null && value in CAR_TYPE_LABELS)

export const useGarageFilters = () => {
  const [params, setParams] = useSearchParams()
  const typeParam = params.get('type')
  const queryParam = params.get('q') ?? ''

  const filters = useMemo<CarFilters>(
    () => ({ type: isTypeFilter(typeParam) ? typeParam : 'all', query: queryParam }),
    [typeParam, queryParam],
  )

  const update = useCallback(
    (key: 'type' | 'q', value: string, empty: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value === empty) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const setType = useCallback((type: CarTypeFilter) => update('type', type, 'all'), [update])
  const setQuery = useCallback((query: string) => update('q', query, ''), [update])
  const reset = useCallback(() => setParams({}, { replace: true }), [setParams])

  return { filters, setType, setQuery, reset }
}
