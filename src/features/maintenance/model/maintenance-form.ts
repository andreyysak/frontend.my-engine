import type { Maintenance, MaintenanceType } from '@shared/types'

export interface MaintenanceFormValues {
  carId: string
  type: MaintenanceType | ''
  date: string
  odometer: string
  cost: string
  note: string
}

export type MaintenanceFormField = keyof MaintenanceFormValues

export type MaintenanceFormErrors = Partial<Record<MaintenanceFormField, string>>

export interface MaintenanceFormContext {
  today: string
  minOdometer: number
}

export const MAX_NOTE_LENGTH = 200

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
