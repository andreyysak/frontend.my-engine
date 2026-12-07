import { useCallback, useMemo, useState } from 'react'
import type {
  MaintenanceFormContext,
  MaintenanceFormErrors,
  MaintenanceFormField,
  MaintenanceFormValues,
} from '@/features/maintenance/model/maintenance-form.ts'
import { validateMaintenanceForm } from '@/features/maintenance/model/maintenance-form.ts'

const NO_ERRORS: MaintenanceFormErrors = {}

export const useMaintenanceForm = (
  initial: () => MaintenanceFormValues,
  resolveContext: (values: MaintenanceFormValues) => MaintenanceFormContext,
) => {
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => (submitted ? validateMaintenanceForm(values, resolveContext(values)) : NO_ERRORS),
    [submitted, values, resolveContext],
  )

  const setField = useCallback(
    <K extends MaintenanceFormField>(field: K, value: MaintenanceFormValues[K]) =>
      setValues((prev) => ({ ...prev, [field]: value })),
    [],
  )

  const submit = useCallback(
    (onValid: (values: MaintenanceFormValues) => void) => {
      setSubmitted(true)
      const found = validateMaintenanceForm(values, resolveContext(values))
      if (Object.keys(found).length === 0) onValid(values)
    },
    [values, resolveContext],
  )

  return { values, errors, setField, submit }
}

export type MaintenanceFormState = ReturnType<typeof useMaintenanceForm>
