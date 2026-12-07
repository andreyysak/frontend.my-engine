import { useCallback, useMemo, useState } from 'react'
import type { CarFormField, CarFormValues, CarPayload } from '@/features/garage/model/car-form.ts'
import { EMPTY_CAR_FORM, applyFieldChange, toCarPayload } from '@/features/garage/model/car-form.ts'
import type { CarFormErrors } from '@/features/garage/model/validate-car-form.ts'
import { isCarFormValid, validateCarForm } from '@/features/garage/model/validate-car-form.ts'

const NO_ERRORS: CarFormErrors = {}

export const useCarForm = (initial: CarFormValues = EMPTY_CAR_FORM) => {
  const [values, setValues] = useState<CarFormValues>(initial)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(
    () => (submitted ? validateCarForm(values) : NO_ERRORS),
    [submitted, values],
  )

  const setField = useCallback(
    <K extends CarFormField>(field: K, value: CarFormValues[K]) =>
      setValues((prev) => applyFieldChange(prev, field, value)),
    [],
  )

  const reset = useCallback((next: CarFormValues = EMPTY_CAR_FORM) => {
    setValues(next)
    setSubmitted(false)
  }, [])

  const submit = useCallback(
    (onValid: (payload: CarPayload) => void) => {
      setSubmitted(true)
      if (isCarFormValid(validateCarForm(values))) onValid(toCarPayload(values))
    },
    [values],
  )

  return { values, errors, setField, reset, submit }
}

export type CarFormState = ReturnType<typeof useCarForm>
