import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { toIsoDate } from '@shared/utils/format.ts'
import type { FuelPeriod } from '@/features/fuel/model/fuel-filters.ts'
import { getPeriodRange, isFuelPeriod } from '@/features/fuel/model/fuel-filters.ts'

type FilterKey = 'car' | 'period' | 'from' | 'to'

export const useFuelFilters = () => {
  const [params, setParams] = useSearchParams()
  const carId = params.get('car') ?? 'all'
  const rawPeriod = params.get('period')
  const period: FuelPeriod = isFuelPeriod(rawPeriod) ? rawPeriod : 'all'
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''

  const range = useMemo(() => getPeriodRange(period, toIsoDate(), { from, to }), [period, from, to])

  const update = useCallback(
    (changes: Partial<Record<FilterKey, string>>) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(changes).forEach(([key, value]) => {
            const isDefault = !value || ((key === 'car' || key === 'period') && value === 'all')
            if (isDefault) next.delete(key)
            else next.set(key, value)
          })
          if (next.get('period') !== 'custom') {
            next.delete('from')
            next.delete('to')
          }
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  const setCarId = useCallback((value: string) => update({ car: value }), [update])
  const setPeriod = useCallback((value: FuelPeriod) => update({ period: value }), [update])
  const setFrom = useCallback((value: string) => update({ from: value }), [update])
  const setTo = useCallback((value: string) => update({ to: value }), [update])
  const reset = useCallback(() => update({ car: '', period: '' }), [update])

  const isFiltered = carId !== 'all' || period !== 'all'

  return { carId, period, from, to, range, isFiltered, setCarId, setPeriod, setFrom, setTo, reset }
}

export type FuelFiltersState = ReturnType<typeof useFuelFilters>
