import './index.scss'
import type { FC, FormEvent } from 'react'
import type { CarType } from '@shared/types'
import { CAR_TYPE_LABELS } from '@shared/types'
import type { CarFormState } from '@/features/garage/hooks/use-car-form.ts'
import { CoreInput } from '@shared/components/ui/core-input'
import { FormField } from '@shared/components/ui/form-field'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'

const CURRENT_YEAR = new Date().getFullYear()

const toOptions = <T extends string>(labels: Record<T, string>): SelectOption[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }))

const TYPE_OPTIONS = toOptions(CAR_TYPE_LABELS)

interface Props {
  id: string
  form: CarFormState
  onSubmit: () => void
  disabled?: boolean
}

export const CarForm: FC<Props> = ({ id, form, onSubmit, disabled = false }) => {
  const { values, setField } = form

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form id={id} className="car-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="car-form__section" disabled={disabled}>
        <FormField className="car-form__field car-form__field--wide" label="Vehicle type" required>
          {(control) => (
            <Select
              {...control}
              options={TYPE_OPTIONS}
              value={values.type}
              onChange={(value) => setField('type', value as CarType)}
            />
          )}
        </FormField>
        <FormField className="car-form__field" label="Brand" required>
          {(control) => (
            <CoreInput
              {...control}
              placeholder="Toyota"
              autoComplete="off"
              value={values.brand}
              onChange={(event) => setField('brand', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="car-form__field" label="Model" required>
          {(control) => (
            <CoreInput
              {...control}
              placeholder="Camry"
              autoComplete="off"
              value={values.model}
              onChange={(event) => setField('model', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="car-form__field" label="Year" required>
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              placeholder={String(CURRENT_YEAR)}
              min={1900}
              max={CURRENT_YEAR}
              value={values.year}
              onChange={(event) => setField('year', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="car-form__field" label="Mileage" required>
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              placeholder="0"
              min={0}
              suffix="km"
              value={values.mileage}
              onChange={(event) => setField('mileage', event.target.value)}
            />
          )}
        </FormField>
      </fieldset>
    </form>
  )
}
