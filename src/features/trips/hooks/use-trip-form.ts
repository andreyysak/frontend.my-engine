import { useCallback, useMemo, useState } from 'react'
import type {
  TripFormErrors,
  TripFormField,
  TripFormValues,
} from '@/features/trips/model/trip-form.ts'
import { validateTripForm } from '@/features/trips/model/trip-form.ts'

const NO_ERRORS: TripFormErrors = {}

export const useTripForm = (initial: () => TripFormValues, today: string) => {
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => (submitted ? validateTripForm(values, { today }) : NO_ERRORS),
    [submitted, values, today],
  )

  const setField = useCallback(
    <K extends TripFormField>(field: K, value: TripFormValues[K]) =>
      setValues((prev) => ({ ...prev, [field]: value })),
    [],
  )

  const submit = useCallback(
    (onValid: (values: TripFormValues) => void) => {
      setSubmitted(true)
      if (Object.keys(validateTripForm(values, { today })).length === 0) onValid(values)
    },
    [values, today],
  )

  return { values, errors, setField, submit }
}

export type TripFormState = ReturnType<typeof useTripForm>
