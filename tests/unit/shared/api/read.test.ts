import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cars,
  fuels,
  kpis,
  kpisByCar,
  maintenances,
  monthlyExpensesByCar,
  reminders,
  trips,
} from '@/mocks'

const delay = vi.hoisted(() => vi.fn(() => Promise.resolve()))

vi.mock('@shared/utils/delay.ts', () => ({ delay }))

const loadApi = async () => {
  vi.resetModules()
  return import('@shared/api')
}

beforeEach(() => {
  delay.mockClear()
})

describe('cars', () => {
  it('returns all cars from the mocks', async () => {
    const { getCars } = await loadApi()

    expect(await getCars()).toEqual(cars)
    expect(delay).toHaveBeenCalledTimes(1)
  })

  it('returns a new array on every call', async () => {
    const { getCars } = await loadApi()
    const first = await getCars()
    first.pop()

    expect(await getCars()).toHaveLength(cars.length)
  })

  it('finds a car by id', async () => {
    const { getCarById } = await loadApi()

    expect(await getCarById('car-2')).toEqual(cars.find((car) => car.id === 'car-2'))
  })

  it('returns null for an unknown id', async () => {
    const { getCarById } = await loadApi()

    expect(await getCarById('missing')).toBeNull()
  })
})

describe('records by car', () => {
  it.each([
    ['getFuelLogs', fuels],
    ['getTrips', trips],
    ['getMaintenance', maintenances],
  ] as const)('%s returns only the records of one car', async (name, source) => {
    const api = await loadApi()
    const records = await api[name]('car-1')

    expect(records).toEqual(source.filter((record) => record.carId === 'car-1'))
    expect(records.length).toBeGreaterThan(0)
    expect(delay).toHaveBeenCalledTimes(1)
  })

  it.each(['getFuelLogs', 'getTrips', 'getMaintenance'] as const)(
    '%s returns an empty list for an unknown car',
    async (name) => {
      const api = await loadApi()

      expect(await api[name]('missing')).toEqual([])
    },
  )
})

describe('reminders', () => {
  it('returns every reminder without a car id', async () => {
    const { getReminders } = await loadApi()

    expect(await getReminders()).toEqual(reminders)
  })

  it('filters reminders by car', async () => {
    const { getReminders } = await loadApi()
    const list = await getReminders('car-2')

    expect(list).toEqual(reminders.filter((reminder) => reminder.carId === 'car-2'))
  })
})

describe('kpis', () => {
  it('returns the summary for all cars and per car', async () => {
    const { getKpis } = await loadApi()

    expect(await getKpis()).toEqual(kpis)
    expect(await getKpis('car-1')).toEqual(kpisByCar['car-1'])
    expect(await getKpis('missing')).toEqual([])
  })

  it('returns copies, so callers cannot change the mocks', async () => {
    const { getKpis } = await loadApi()
    const [first] = await getKpis()
    first.value = -1

    expect((await getKpis())[0].value).toBe(kpis[0].value)
  })
})

describe('getMonthlyExpenses', () => {
  it('sums all cars by month in chronological order', async () => {
    const { getMonthlyExpenses } = await loadApi()
    const list = await getMonthlyExpenses('all', 120)
    const months = list.map((expense) => expense.month)

    expect(months).toEqual([...months].sort())

    const sample = list[list.length - 1]
    const expectedFuel = Object.values(monthlyExpensesByCar)
      .flat()
      .filter((expense) => expense.month === sample.month)
      .reduce((sum, expense) => sum + expense.fuel, 0)
    expect(sample.fuel).toBe(expectedFuel)
  })

  it('limits the result to the last months', async () => {
    const { getMonthlyExpenses } = await loadApi()
    const all = await getMonthlyExpenses('car-1', 120)
    const last3 = await getMonthlyExpenses('car-1', 3)

    expect(last3).toEqual(all.slice(-3))
  })

  it('returns an empty list for an unknown car', async () => {
    const { getMonthlyExpenses } = await loadApi()

    expect(await getMonthlyExpenses('missing')).toEqual([])
  })
})
