import type { Maintenance, MaintenanceType, ServiceInterval } from '@shared/types'

export interface MaintenanceFormValues {
  carId: string
  type: MaintenanceType | ''
  date: string
  odometer: string
  cost: string
  note: string
  intervalDistance: string
  intervalMonths: string
}

export type MaintenanceFormField = keyof MaintenanceFormValues

export type MaintenanceFormErrors = Partial<Record<MaintenanceFormField, string>>

export interface MaintenanceFormContext {
  today: string
  minOdometer: number
}

export const MAX_NOTE_LENGTH = 200
export const MAX_INTERVAL_DISTANCE = 300_000
export const MAX_INTERVAL_MONTHS = 120

const isBlank = (value: string) => value.trim() === ''

export const createMaintenanceForm = (
  carId: string,
  today: string,
  mileage?: number,
): MaintenanceFormValues => ({
  carId,
  type: '',
  date: today,
  odometer: mileage === undefined ? '' : String(mileage),
  cost: '',
  note: '',
  intervalDistance: '',
  intervalMonths: '',
})

export const validateMaintenanceForm = (
  values: MaintenanceFormValues,
  { today, minOdometer }: MaintenanceFormContext,
): MaintenanceFormErrors => {
  const errors: MaintenanceFormErrors = {}

  if (!values.carId) errors.carId = 'Choose a car'
  if (!values.type) errors.type = 'Choose what was done'

  if (isBlank(values.date)) errors.date = 'Date is required'
  else if (values.date > today) errors.date = 'Date cannot be in the future'

  const odometer = Number(values.odometer)
  if (isBlank(values.odometer)) errors.odometer = 'Odometer is required'
  else if (!Number.isInteger(odometer) || odometer < 0) {
    errors.odometer = 'Odometer must be a whole number of 0 or more'
  } else if (odometer < minOdometer) {
    errors.odometer = `Odometer cannot be less than the previous record (${minOdometer.toLocaleString('uk-UA')} km)`
  }

  if (!isBlank(values.cost)) {
    const cost = Number(values.cost)
    if (!Number.isFinite(cost) || cost < 0) errors.cost = 'Cost must be 0 or more'
  }

  if (!isBlank(values.intervalDistance)) {
    const distance = Number(values.intervalDistance)
    if (!Number.isInteger(distance) || distance <= 0 || distance > MAX_INTERVAL_DISTANCE) {
      errors.intervalDistance = `Enter whole kilometres from 1 to ${MAX_INTERVAL_DISTANCE.toLocaleString('uk-UA')}`
    }
  }

  if (!isBlank(values.intervalMonths)) {
    const months = Number(values.intervalMonths)
    if (!Number.isInteger(months) || months <= 0 || months > MAX_INTERVAL_MONTHS) {
      errors.intervalMonths = `Enter whole months from 1 to ${MAX_INTERVAL_MONTHS}`
    }
  }

  if (values.note.trim().length > MAX_NOTE_LENGTH) {
    errors.note = `Note must be at most ${MAX_NOTE_LENGTH} characters`
  }

  return errors
}

export const toMaintenancePayload = (values: MaintenanceFormValues): Omit<Maintenance, 'id'> => {
  const cost = isBlank(values.cost) ? undefined : Number(values.cost)
  const note = values.note.trim() || undefined

  return {
    carId: values.carId,
    date: values.date,
    odometer: Number(values.odometer),
    items: [{ type: values.type as MaintenanceType, cost }],
    totalCost: cost,
    note,
  }
}

export const resolveServiceInterval = (
  values: MaintenanceFormValues,
  current?: ServiceInterval,
): ServiceInterval | null => {
  const distance = isBlank(values.intervalDistance)
    ? current?.distance
    : Number(values.intervalDistance)
  const months = isBlank(values.intervalMonths) ? current?.months : Number(values.intervalMonths)
  return distance || months ? { distance, months } : null
}

export const hasIntervalInput = (values: MaintenanceFormValues) =>
  !isBlank(values.intervalDistance) || !isBlank(values.intervalMonths)

export interface NextServicePreview {
  odometer?: number
  date?: string
}

export const getNextServicePreview = (
  values: MaintenanceFormValues,
  interval: ServiceInterval | null,
): NextServicePreview | null => {
  if (!interval) return null
  const preview: NextServicePreview = {}
  const odometer = Number(values.odometer)

  if (interval.distance && !isBlank(values.odometer) && Number.isFinite(odometer)) {
    preview.odometer = odometer + interval.distance
  }

  if (interval.months && !isBlank(values.date)) {
    const date = new Date(`${values.date}T00:00:00`)
    date.setMonth(date.getMonth() + interval.months)
    preview.date = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  return preview.odometer !== undefined || preview.date !== undefined ? preview : null
}
