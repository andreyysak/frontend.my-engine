import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cars, reminders } from '@/mocks'
import type { Car, Maintenance, Trip } from '@shared/types'
import { refuel } from '../../../factories/fuel.ts'

vi.mock('@shared/utils/delay.ts', () => ({ delay: () => Promise.resolve() }))

let api: typeof import('@shared/api')

beforeEach(async () => {
  vi.resetModules()
  api = await import('@shared/api')
})

const newCar = (): Omit<Car, 'id'> => ({
  ...cars[0],
  brand: 'Skoda',
  model: 'Octavia',
  year: 2020,
  mileage: 120000,
})

describe('addCar', () => {
  it('stores a car with a generated id', async () => {
    const car = await api.addCar(newCar())

    expect(car.id).toEqual(expect.any(String))
    expect(car).toMatchObject({ brand: 'Skoda', model: 'Octavia' })
    expect(await api.getCarById(car.id)).toEqual(car)
    expect(await api.getCars()).toHaveLength(cars.length + 1)
  })

  it('generates unique ids', async () => {
    const [first, second] = await Promise.all([api.addCar(newCar()), api.addCar(newCar())])

    expect(first.id).not.toBe(second.id)
  })
})

describe('updateCar', () => {
  it('merges changes into the stored car', async () => {
    const updated = await api.updateCar('car-1', { mileage: 99999 })

    expect(updated).toMatchObject({ id: 'car-1', mileage: 99999, brand: cars[0].brand })
    expect((await api.getCarById('car-1'))?.mileage).toBe(99999)
  })

  it('clears a field set to undefined explicitly', async () => {
    await api.updateCar('car-1', { vin: undefined })

    expect((await api.getCarById('car-1'))?.vin).toBeUndefined()
  })

  it('returns null and changes nothing for an unknown id', async () => {
    expect(await api.updateCar('missing', { mileage: 1 })).toBeNull()
    expect(await api.getCars()).toEqual(cars)
  })
})

describe('deleteCar', () => {
  it('removes the car', async () => {
    await api.deleteCar('car-2')

    expect(await api.getCarById('car-2')).toBeNull()
    expect(await api.getCars()).toHaveLength(cars.length - 1)
  })

  it('does nothing for an unknown id', async () => {
    await expect(api.deleteCar('missing')).resolves.toBeUndefined()
    expect(await api.getCars()).toEqual(cars)
  })
})

describe('records', () => {
  it('addFuelLog makes the record readable for its car', async () => {
    const before = await api.getFuelLogs('car-1')
    const log = await api.addFuelLog(refuel({ carId: 'car-1', odometer: 90000 }))

    const after = await api.getFuelLogs('car-1')
    expect(after).toHaveLength(before.length + 1)
    expect(after).toContainEqual(log)
    expect(await api.getFuelLogs('car-2')).not.toContainEqual(log)
  })

  it('addTrip makes the trip readable for its car', async () => {
    const data: Omit<Trip, 'id'> = {
      carId: 'car-2',
      date: '2026-12-01',
      from: 'Kyiv',
      to: 'Lviv',
      distance: 540,
      odometer: 43000,
    }
    const trip = await api.addTrip(data)

    expect(trip).toMatchObject(data)
    expect(await api.getTrips('car-2')).toContainEqual(trip)
  })

  it('addMaintenance makes the service readable for its car', async () => {
    const data: Omit<Maintenance, 'id'> = {
      carId: 'car-1',
      date: '2026-12-01',
      odometer: 85000,
      items: [{ type: 'oil_change', cost: 1800 }],
    }
    const record = await api.addMaintenance(data)

    expect(await api.getMaintenance('car-1')).toContainEqual(record)
  })
})

describe('saveReminderInterval', () => {
  it('updates the reminder of that car and type', async () => {
    const existing = reminders[0]
    const saved = await api.saveReminderInterval(existing.carId, existing.type, {
      distance: 8000,
      months: 6,
    })

    expect(saved).toMatchObject({
      id: existing.id,
      enabled: true,
      interval: { distance: 8000, months: 6 },
      notifyBefore: { distance: 800, days: 30 },
    })
    expect(await api.getReminders()).toHaveLength(reminders.length)
  })

  it('creates a reminder when there is none', async () => {
    const saved = await api.saveReminderInterval('car-2', 'spark_plugs', { distance: 30000 })

    expect(saved).toMatchObject({
      carId: 'car-2',
      type: 'spark_plugs',
      notifyBefore: { distance: 1000, days: undefined },
    })
    expect(await api.getReminders('car-2')).toContainEqual(saved)
  })
})

describe('isolation', () => {
  it('starts every test from the mock data', async () => {
    expect(await api.getCars()).toEqual(cars)
    expect(await api.getReminders()).toEqual(reminders)
  })
})
