import { describe, expect, it } from 'vitest'
import { getCategoryTotals, getExpenseTotal } from '@/features/analytics/utils/format.ts'
import type { MonthlyExpense } from '@shared/types'
import { getPercentages } from '@shared/utils/get-percentages.ts'

const month = (overrides: Partial<MonthlyExpense> = {}): MonthlyExpense => ({
  month: '2026-11',
  fuel: 0,
  maintenance: 0,
  repair: 0,
  other: 0,
  ...overrides,
})

describe('getExpenseTotal', () => {
  it('sums all categories of a month', () => {
    expect(getExpenseTotal(month({ fuel: 4200, maintenance: 1800, repair: 0, other: 350 }))).toBe(
      6350,
    )
  })

  it('sums only the requested categories', () => {
    expect(getExpenseTotal(month({ fuel: 4200, repair: 900 }), ['fuel'])).toBe(4200)
  })
})

describe('getCategoryTotals', () => {
  it('sums each category over the period', () => {
    const totals = getCategoryTotals([
      month({ fuel: 4000, other: 100 }),
      month({ month: '2026-12', fuel: 3500, maintenance: 2400 }),
    ])

    expect(totals).toEqual({ fuel: 7500, maintenance: 2400, repair: 0, other: 100 })
  })

  it('returns zeros for an empty period', () => {
    expect(getCategoryTotals([])).toEqual({ fuel: 0, maintenance: 0, repair: 0, other: 0 })
  })
})

describe('getPercentages', () => {
  it('always sums to 100', () => {
    const shares = getPercentages([1, 1, 1])

    expect(shares.reduce((sum, value) => sum + value, 0)).toBe(100)
    expect(shares).toEqual([34, 33, 33])
  })

  it('gives the extra points to the largest remainders', () => {
    expect(getPercentages([7500, 2400, 0, 100])).toEqual([75, 24, 0, 1])
    expect(getPercentages([2, 1])).toEqual([67, 33])
  })

  it('returns zeros when the total is zero', () => {
    expect(getPercentages([0, 0])).toEqual([0, 0])
    expect(getPercentages([])).toEqual([])
  })
})
