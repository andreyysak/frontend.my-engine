import { describe, expect, it } from 'vitest'
import {
  getLocaleFirstDay,
  getMonthStart,
  getWeekStart,
} from '@/features/trips/model/trip-stats.ts'

describe('getLocaleFirstDay', () => {
  it('reads the first day of the week from the locale', () => {
    expect(getLocaleFirstDay('uk-UA')).toBe(1)
    expect(getLocaleFirstDay('en-US')).toBe(0)
  })

  it('falls back to Monday for an invalid locale', () => {
    expect(getLocaleFirstDay('not a locale')).toBe(1)
  })
})

describe('getWeekStart', () => {
  it('returns the same day when it starts the week', () => {
    expect(getWeekStart('2026-12-07', 1)).toBe('2026-12-07')
  })

  it('goes back to Monday or Sunday', () => {
    expect(getWeekStart('2026-12-06', 1)).toBe('2026-11-30')
    expect(getWeekStart('2026-12-09', 0)).toBe('2026-12-06')
  })

  it('crosses month, year and daylight saving boundaries', () => {
    expect(getWeekStart('2027-01-01', 1)).toBe('2026-12-28')
    expect(getWeekStart('2026-03-31', 1)).toBe('2026-03-30')
    expect(getWeekStart('2026-04-01', 0)).toBe('2026-03-29')
    expect(getWeekStart('2026-10-27', 1)).toBe('2026-10-26')
  })
})

describe('getMonthStart', () => {
  it('returns the first day of the month', () => {
    expect(getMonthStart('2026-12-07')).toBe('2026-12-01')
    expect(getMonthStart('2026-02-28')).toBe('2026-02-01')
  })
})
