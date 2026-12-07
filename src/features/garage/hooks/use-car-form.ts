import { useCallback, useState } from 'react'
import type { CarFormField, CarFormValues } from '@/features/garage/model/car-form.ts'
import { EMPTY_CAR_FORM, applyFieldChange } from '@/features/garage/model/car-form.ts'

export const useCarForm = (initial: CarFormValues = EMPTY_CAR_FORM) => {
  const [values, setValues] = useState<CarFormValues>(initial)

  const setField = useCallback(
    <K extends CarFormField>(field: K, value: CarFormValues[K]) =>
      setValues((prev) => applyFieldChange(prev, field, value)),
    [],
  )

  const reset = useCallback((next: CarFormValues = EMPTY_CAR_FORM) => setValues(next), [])

  return { values, setField, reset }
}

export type CarFormState = ReturnType<typeof useCarForm>
