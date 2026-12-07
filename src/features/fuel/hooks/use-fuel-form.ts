import { useCallback, useMemo, useState } from 'react'
import type { Car } from '@shared/types'
import type {
  FuelFormErrors,
  FuelFormField,
  FuelFormValues,
} from '@/features/fuel/model/fuel-form.ts'
import { applyCar, validateFuelForm } from '@/features/fuel/model/fuel-form.ts'

const NO_ERRORS: FuelFormErrors = {}

export const useFuelForm = (initial: () => FuelFormValues) => {
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => (submitted ? validateFuelForm(values) : NO_ERRORS),
    [submitted, values],
  )

  const setField = useCallback(
    <K extends FuelFormField>(field: K, value: FuelFormValues[K]) =>
      setValues((prev) => ({ ...prev, [field]: value })),
    [],
  )

  const setCar = useCallback((car?: Car) => setValues((prev) => applyCar(prev, car)), [])

  const submit = useCallback(
    (onValid: (values: FuelFormValues) => void) => {
      setSubmitted(true)
      if (Object.keys(validateFuelForm(values)).length === 0) onValid(values)
    },
    [values],
  )

  return { values, errors, setField, setCar, submit }
}

export type FuelFormState = ReturnType<typeof useFuelForm>
