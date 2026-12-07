import type {
  Maintenance,
  Reminder,
  ReminderDue,
  ReminderStatus,
  StatusVariant,
} from '@shared/types'
import { addMonths, parseLocalDate, toLocalIso } from '@shared/utils/dates.ts'

const DAY_MS = 24 * 60 * 60 * 1000

const STATUS_ORDER: Record<ReminderStatus, number> = {
  overdue: 0,
  soon: 1,
  ok: 2,
}

export const REMINDER_STATUS_VARIANT: Record<ReminderStatus, StatusVariant> = {
  ok: 'success',
  soon: 'warning',
  overdue: 'danger',
}

export const REMINDER_STATUS_LABELS: Record<ReminderStatus, string> = {
  ok: 'OK',
  soon: 'Soon',
  overdue: 'Overdue',
}

export const getLastMaintenance = (
  reminder: Reminder,
  maintenances: Maintenance[],
): Maintenance | null => {
  return maintenances
    .filter(
      (maintenance) =>
        maintenance.carId === reminder.carId &&
        maintenance.items.some((item) => item.type === reminder.type),
    )
    .reduce<Maintenance | null>(
      (latest, maintenance) => (!latest || maintenance.date > latest.date ? maintenance : latest),
      null,
    )
}

const resolveStatus = (
  reminder: Reminder,
  remainingDistance?: number,
  remainingDays?: number,
): ReminderStatus => {
  const { notifyBefore } = reminder

  if (
    (remainingDistance !== undefined && remainingDistance <= 0) ||
    (remainingDays !== undefined && remainingDays <= 0)
  ) {
    return 'overdue'
  }

  if (
    (remainingDistance !== undefined &&
      notifyBefore.distance !== undefined &&
      remainingDistance <= notifyBefore.distance) ||
    (remainingDays !== undefined &&
      notifyBefore.days !== undefined &&
      remainingDays <= notifyBefore.days)
  ) {
    return 'soon'
  }

  return 'ok'
}

export const getReminderDue = (
  reminder: Reminder,
  maintenances: Maintenance[],
  mileage: number,
  today: Date = new Date(),
): ReminderDue => {
  const base = { reminderId: reminder.id, carId: reminder.carId, type: reminder.type }
  const last = getLastMaintenance(reminder, maintenances)

  if (!last) return { ...base, status: 'overdue', progress: 1 }

  const { distance, months } = reminder.interval
  const ratios: number[] = []
  const due: Partial<ReminderDue> = {}

  if (distance) {
    due.nextDueOdometer = last.odometer + distance
    due.remainingDistance = due.nextDueOdometer - mileage
    ratios.push((mileage - last.odometer) / distance)
  }

  if (months) {
    const start = parseLocalDate(last.date)
    const dueDate = addMonths(start, months)
    due.nextDueDate = toLocalIso(dueDate)
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    due.remainingDays = Math.round((dueDate.getTime() - todayStart.getTime()) / DAY_MS)
    ratios.push((today.getTime() - start.getTime()) / (dueDate.getTime() - start.getTime()))
  }

  return {
    ...base,
    ...due,
    status: resolveStatus(reminder, due.remainingDistance, due.remainingDays),
    progress: Math.max(0, ...ratios),
  }
}

export const compareReminderDue = (a: ReminderDue, b: ReminderDue) =>
  STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.progress - a.progress
