import { beforeEach, describe, expect, it } from 'vitest'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import type { AppSettings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'
import {
  formatConsumption,
  formatCurrency,
  formatDate,
  formatDistance,
  formatDuration,
  formatNumber,
  formatPricePerVolume,
  formatShortDate,
  formatSpeed,
  formatVolume,
  getConsumptionLabel,
  getPricePerVolumeUnit,
  toIsoDate,
} from '@shared/utils/format.ts'

const NBSP = ' '

const useSettings = (changes: Partial<AppSettings>) => useSettingsStore.getState().update(changes)

beforeEach(() => {
  useSettingsStore.setState(DEFAULT_SETTINGS)
})

describe('formatNumber', () => {
  it('groups thousands with a non-breaking space', () => {
    expect(formatNumber(1234567)).toBe(`1${NBSP}234${NBSP}567`)
  })

  it('uses a comma for decimals and rounds to the given digits', () => {
    expect(formatNumber(12.345, 2)).toBe('12,35')
    expect(formatNumber(12.3, 2)).toBe('12,3')
  })

  it('rounds to an integer by default', () => {
    expect(formatNumber(2.4)).toBe('2')
    expect(formatNumber(2.6)).toBe('3')
  })

  it('handles zero, negative and very large values', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(-1500.5, 1)).toBe(`-1${NBSP}500,5`)
    expect(formatNumber(1e12)).toBe(`1${NBSP}000${NBSP}000${NBSP}000${NBSP}000`)
  })
})

describe('formatCurrency', () => {
  it('puts the hryvnia symbol after the amount', () => {
    expect(formatCurrency(1500)).toBe(`1${NBSP}500 ₴`)
  })

  it('puts the dollar symbol before the amount', () => {
    useSettings({ currency: 'USD' })
    expect(formatCurrency(1500)).toBe(`$1${NBSP}500`)
  })

  it('puts the euro symbol after the amount', () => {
    useSettings({ currency: 'EUR' })
    expect(formatCurrency(9.99, 2)).toBe('9,99 €')
  })

  it('formats zero and negative amounts', () => {
    expect(formatCurrency(0)).toBe('0 ₴')
    expect(formatCurrency(-250)).toBe('-250 ₴')
  })
})

describe('distance and speed', () => {
  it('formats kilometres by default', () => {
    expect(formatDistance(84200)).toBe(`84${NBSP}200 km`)
    expect(formatSpeed(80)).toBe('80 km/h')
  })

  it('converts to miles', () => {
    useSettings({ distanceUnit: 'mi' })
    expect(formatDistance(160.9344)).toBe('100 mi')
    expect(formatDistance(1, 2)).toBe('0,62 mi')
    expect(formatSpeed(100)).toBe('62 mi/h')
  })
})

describe('volume and price per volume', () => {
  it('formats litres with up to two decimals', () => {
    expect(formatVolume(40)).toBe('40 L')
    expect(formatVolume(12.345)).toBe('12,35 L')
    expect(formatPricePerVolume(54.9)).toBe('54,9 ₴/L')
  })

  it('converts to gallons and price per gallon', () => {
    useSettings({ volumeUnit: 'gal', currency: 'USD' })
    expect(formatVolume(37.85411784)).toBe('10 gal')
    expect(formatPricePerVolume(1)).toBe('3,79 $/gal')
    expect(getPricePerVolumeUnit()).toBe('$/gal')
  })
})

describe('formatConsumption', () => {
  it('keeps L/100 km by default', () => {
    expect(formatConsumption(8)).toBe('8 L/100 km')
    expect(getConsumptionLabel()).toBe('L/100 km')
  })

  it('switches to mpg for miles and gallons', () => {
    useSettings({ distanceUnit: 'mi', volumeUnit: 'gal' })
    expect(formatConsumption(8)).toBe('29,4 mpg')
  })

  it('uses volume per 100 distance units for mixed units', () => {
    useSettings({ distanceUnit: 'mi' })
    expect(formatConsumption(8)).toBe('12,9 L/100 mi')

    useSettings({ distanceUnit: 'km', volumeUnit: 'gal' })
    expect(formatConsumption(8)).toBe('2,1 gal/100 km')
  })

  it('returns zero instead of Infinity without consumption', () => {
    useSettings({ distanceUnit: 'mi', volumeUnit: 'gal' })
    expect(formatConsumption(0)).toBe('0 mpg')
  })
})

describe('dates', () => {
  it('formats ISO dates in English', () => {
    expect(formatDate('2026-12-07')).toBe('Dec 7, 2026')
    expect(formatShortDate('2026-01-05')).toBe('Jan 5')
  })

  it('does not shift the day on a daylight saving change', () => {
    expect(formatDate('2026-03-29')).toBe('Mar 29, 2026')
    expect(formatDate('2026-10-25')).toBe('Oct 25, 2026')
  })

  it('builds a local ISO date, not the UTC one', () => {
    expect(toIsoDate(new Date(2026, 2, 29, 0, 30))).toBe('2026-03-29')
    expect(toIsoDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })
})

describe('formatDuration', () => {
  it('formats minutes only', () => {
    expect(formatDuration(0)).toBe('0 min')
    expect(formatDuration(45)).toBe('45 min')
  })

  it('formats whole hours and hours with minutes', () => {
    expect(formatDuration(60)).toBe('1 h')
    expect(formatDuration(135)).toBe('2 h 15 min')
  })

  it('rounds before splitting into hours', () => {
    expect(formatDuration(59.6)).toBe('1 h')
    expect(formatDuration(119.6)).toBe('2 h')
  })

  it('never returns negative durations', () => {
    expect(formatDuration(-5)).toBe('0 min')
  })
})
