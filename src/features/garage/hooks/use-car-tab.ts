import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export const CAR_TABS = ['overview', 'maintenance', 'fuel', 'trips'] as const

export type CarTab = (typeof CAR_TABS)[number]

const DEFAULT_TAB: CarTab = 'overview'

const isCarTab = (value: string | null): value is CarTab =>
  value !== null && (CAR_TABS as readonly string[]).includes(value)

export const useCarTab = () => {
  const [params, setParams] = useSearchParams()
  const param = params.get('tab')
  const tab: CarTab = isCarTab(param) ? param : DEFAULT_TAB

  const setTab = useCallback(
    (next: CarTab) =>
      setParams((prev) => {
        const updated = new URLSearchParams(prev)
        if (next === DEFAULT_TAB) updated.delete('tab')
        else updated.set('tab', next)
        return updated
      }),
    [setParams],
  )

  return { tab, setTab }
}
