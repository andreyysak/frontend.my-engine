import { describe, expect, it } from 'vitest'
import { addMonths, parseLocalDate, toLocalIso } from '@shared/utils/dates.ts'

const shift = (date: string, months: number) => toLocalIso(addMonths(parseLocalDate(date), months))

describe('date helpers', () => {
  it('parses and prints a local date without shifting the day', () => {
    expect(toLocalIso(parseLocalDate('2026-03-29'))).toBe('2026-03-29')
    expect(parseLocalDate('2026-03-29').getHours()).toBe(0)
  })

  it('adds and subtracts months', () => {
    expect(shift('2026-01-15', 1)).toBe('2026-02-15')
    expect(shift('2026-11-15', 3)).toBe('2027-02-15')
    expect(shift('2026-03-15', -3)).toBe('2025-12-15')
  })

  it('clamps to the last day of a shorter month', () => {
    expect(shift('2026-01-31', 1)).toBe('2026-02-28')
    expect(shift('2028-01-31', 1)).toBe('2028-02-29')
    expect(shift('2026-05-31', -1)).toBe('2026-04-30')
  })
})
