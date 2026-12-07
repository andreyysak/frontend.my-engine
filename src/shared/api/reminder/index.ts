import type { MaintenanceType, NotifyBefore, Reminder, ServiceInterval } from '@shared/types'
import { reminders } from '@/mocks'
import { delay } from '@shared/utils/delay.ts'

const store: Reminder[] = [...reminders]

export const getReminders = async (carId?: string): Promise<Reminder[]> => {
  await delay()
  return store.filter((reminder) => !carId || reminder.carId === carId)
}

const DEFAULT_NOTIFY_DAYS = 30
const MAX_NOTIFY_DISTANCE = 1000

const getDefaultNotifyBefore = (interval: ServiceInterval): NotifyBefore => ({
  distance: interval.distance
    ? Math.min(MAX_NOTIFY_DISTANCE, Math.round(interval.distance * 0.1))
    : undefined,
  days: interval.months ? DEFAULT_NOTIFY_DAYS : undefined,
})

export const saveReminderInterval = async (
  carId: string,
  type: MaintenanceType,
  interval: ServiceInterval,
): Promise<Reminder> => {
  await delay()
  const index = store.findIndex((item) => item.carId === carId && item.type === type)
  const notifyBefore = getDefaultNotifyBefore(interval)

  if (index !== -1) {
    const updated: Reminder = { ...store[index], interval, notifyBefore, enabled: true }
    store[index] = updated
    return updated
  }

  const reminder: Reminder = {
    id: crypto.randomUUID(),
    carId,
    type,
    enabled: true,
    interval,
    notifyBefore,
  }
  store.push(reminder)
  return reminder
}
