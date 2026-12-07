import { describe, expect, it } from 'vitest'
import {
  compareReminderDue,
  getLastMaintenance,
  getReminderDue,
} from '@shared/utils/reminder-due.ts'
import { reminder, service } from '../../../factories/maintenance.ts'

const TODAY = new Date(2026, 5, 1)

describe('getReminderDue by distance', () => {
  const byDistance = reminder({ interval: { distance: 10000 }, notifyBefore: { distance: 1000 } })
  const history = [service({ odometer: 50000 })]

  it('is ok before the notification threshold', () => {
    const due = getReminderDue(byDistance, history, 55000, TODAY)

    expect(due).toMatchObject({
      status: 'ok',
      nextDueOdometer: 60000,
      remainingDistance: 5000,
      progress: 0.5,
    })
    expect(due.nextDueDate).toBeUndefined()
  })

  it('is soon inside the notifyBefore zone, including its edge', () => {
    expect(getReminderDue(byDistance, history, 59000, TODAY).status).toBe('soon')
    expect(getReminderDue(byDistance, history, 59500, TODAY).status).toBe('soon')
  })

  it('is overdue when the interval is reached or exceeded', () => {
    expect(getReminderDue(byDistance, history, 60000, TODAY)).toMatchObject({
      status: 'overdue',
      remainingDistance: 0,
    })
    expect(getReminderDue(byDistance, history, 62000, TODAY)).toMatchObject({
      status: 'overdue',
      remainingDistance: -2000,
      progress: 1.2,
    })
  })

  it('stays ok when the car mileage is below the last record', () => {
    const due = getReminderDue(byDistance, history, 48000, TODAY)

    expect(due).toMatchObject({ status: 'ok', remainingDistance: 12000, progress: 0 })
  })
})

describe('getReminderDue by time', () => {
  const byTime = reminder({ interval: { months: 12 }, notifyBefore: { days: 30 } })
  const history = [service({ date: '2026-01-15' })]

  it('is ok far from the due date', () => {
    const due = getReminderDue(byTime, history, 0, new Date(2026, 6, 15))

    expect(due).toMatchObject({ status: 'ok', nextDueDate: '2027-01-15', remainingDays: 184 })
    expect(due.nextDueOdometer).toBeUndefined()
  })

  it('is soon within notifyBefore days', () => {
    expect(getReminderDue(byTime, history, 0, new Date(2026, 11, 16)).status).toBe('soon')
    expect(getReminderDue(byTime, history, 0, new Date(2026, 11, 20)).status).toBe('soon')
  })

  it('is overdue on and after the due date', () => {
    expect(getReminderDue(byTime, history, 0, new Date(2027, 0, 15))).toMatchObject({
      status: 'overdue',
      remainingDays: 0,
    })
    expect(getReminderDue(byTime, history, 0, new Date(2027, 1, 1)).status).toBe('overdue')
  })

  it('keeps the calendar day across daylight saving changes', () => {
    const due = getReminderDue(
      reminder({ interval: { months: 1 } }),
      [service({ date: '2026-03-15' })],
      0,
      TODAY,
    )

    expect(due.nextDueDate).toBe('2026-04-15')
  })

  it('clamps the due date to the end of a shorter month', () => {
    const due = getReminderDue(
      reminder({ interval: { months: 1 } }),
      [service({ date: '2026-01-31' })],
      0,
      TODAY,
    )

    expect(due.nextDueDate).toBe('2026-02-28')
  })
})

describe('getReminderDue with distance and time', () => {
  const both = reminder({
    interval: { distance: 10000, months: 12 },
    notifyBefore: { distance: 1000, days: 30 },
  })
  const history = [service({ odometer: 50000, date: '2026-01-15' })]

  it('takes the worse status when time is overdue', () => {
    const due = getReminderDue(both, history, 52000, new Date(2027, 1, 1))

    expect(due.status).toBe('overdue')
    expect(due.remainingDistance).toBe(8000)
  })

  it('takes the worse status when distance is close', () => {
    expect(getReminderDue(both, history, 59500, new Date(2026, 2, 1)).status).toBe('soon')
  })

  it('uses the larger share of the interval as progress', () => {
    const due = getReminderDue(both, history, 52500, new Date(2026, 6, 15))

    expect(due.progress).toBeCloseTo(0.5, 1)
    expect(due.progress).toBeGreaterThan(0.25)
  })
})

describe('getReminderDue edge cases', () => {
  it('is overdue without any previous service', () => {
    expect(getReminderDue(reminder(), [], 50000, TODAY)).toMatchObject({
      status: 'overdue',
      progress: 1,
    })
  })

  it('is ok with a zero or empty interval', () => {
    const due = getReminderDue(
      reminder({ interval: { distance: 0, months: 0 } }),
      [service()],
      90000,
      TODAY,
    )

    expect(due).toMatchObject({ status: 'ok', progress: 0 })
    expect(due.remainingDistance).toBeUndefined()
    expect(due.remainingDays).toBeUndefined()
  })

  it('without notifyBefore goes straight from ok to overdue', () => {
    const plain = reminder({ interval: { distance: 10000 }, notifyBefore: {} })
    const history = [service({ odometer: 50000 })]

    expect(getReminderDue(plain, history, 59999, TODAY).status).toBe('ok')
    expect(getReminderDue(plain, history, 60000, TODAY).status).toBe('overdue')
  })
})

describe('getLastMaintenance', () => {
  it('picks the latest record of the same car and type', () => {
    const latest = service({ date: '2026-04-01' }, ['oil_change', 'oil_filter'])
    const history = [
      service({ date: '2026-01-01' }),
      latest,
      service({ date: '2026-05-01' }, ['brake_pads']),
      service({ date: '2026-05-10', carId: 'car-2' }),
    ]

    expect(getLastMaintenance(reminder(), history)).toBe(latest)
  })

  it('returns null without matching records', () => {
    expect(getLastMaintenance(reminder(), [service({}, ['air_filter'])])).toBeNull()
  })
})

describe('compareReminderDue', () => {
  it('sorts overdue first, then by progress', () => {
    const base = { reminderId: 'r', carId: 'car-1', type: 'oil_change' } as const
    const list = [
      { ...base, status: 'ok' as const, progress: 0.9 },
      { ...base, status: 'soon' as const, progress: 0.95 },
      { ...base, status: 'overdue' as const, progress: 1.1 },
      { ...base, status: 'ok' as const, progress: 0.2 },
      { ...base, status: 'overdue' as const, progress: 1.5 },
    ]

    expect([...list].sort(compareReminderDue).map((due) => [due.status, due.progress])).toEqual([
      ['overdue', 1.5],
      ['overdue', 1.1],
      ['soon', 0.95],
      ['ok', 0.9],
      ['ok', 0.2],
    ])
  })
})
