import { useCallback, useMemo, useState } from 'react'
import type { Car } from '@shared/types'
import type {
  FuelFormContext,
  FuelFormErrors,
  FuelFormField,
  FuelFormValues,
} from '@/features/fuel/model/fuel-form.ts'
import {
  applyCar,
  applyFuelFieldChange,
  validateFuelForm,
} from '@/features/fuel/model/fuel-form.ts'

const NO_ERRORS: FuelFormErrors = {}

export const useFuelForm = (
  initial: () => FuelFormValues,
  resolveContext: (values: FuelFormValues) => FuelFormContext,
) => {
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => (submitted ? validateFuelForm(values, resolveContext(values)) : NO_ERRORS),
    [submitted, values, resolveContext],
  )

  const setField = useCallback(
    <K extends FuelFormField>(field: K, value: FuelFormValues[K]) =>
      setValues((prev) => applyFuelFieldChange(prev, field, value)),
    [],
  )

  const setCar = useCallback((car?: Car) => setValues((prev) => applyCar(prev, car)), [])

  const submit = useCallback(
    (onValid: (values: FuelFormValues) => void) => {
      setSubmitted(true)
      const found = validateFuelForm(values, resolveContext(values))
      if (Object.keys(found).length === 0) onValid(values)
    },
    [values, resolveContext],
  )

  return { values, errors, setField, setCar, submit }
}

export type FuelFormState = ReturnType<typeof useFuelForm>
