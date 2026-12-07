import type { Reminder } from '@shared/types'
import { reminders } from '@/mocks'
import { delay } from '@shared/utils/delay.ts'

const store: Reminder[] = [...reminders]

export const getReminders = async (carId?: string): Promise<Reminder[]> => {
  await delay()
  return store.filter((reminder) => !carId || reminder.carId === carId)
}
