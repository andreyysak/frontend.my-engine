import './index.scss'
import type { FC, FormEvent } from 'react'
import type { MaintenanceType } from '@shared/types'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { CarSelect } from '@/features/cars'
import type { MaintenanceFormState } from '@/features/maintenance/hooks/use-maintenance-form.ts'
import type { MaintenanceFormValues } from '@/features/maintenance/model/maintenance-form.ts'
import { MAX_NOTE_LENGTH } from '@/features/maintenance/model/maintenance-form.ts'
import { CoreInput } from '@shared/components/ui/core-input'
import { DatePicker } from '@shared/components/ui/date-picker'
import { FormField } from '@shared/components/ui/form-field'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'
import { Textarea } from '@shared/components/ui/textarea'

const TYPE_OPTIONS: SelectOption[] = (
  Object.keys(MAINTENANCE_TYPE_LABELS) as MaintenanceType[]
).map((type) => ({ value: type, label: MAINTENANCE_TYPE_LABELS[type] }))

interface Props {
  id: string
  form: MaintenanceFormState
  today: string
  onSubmit: (values: MaintenanceFormValues) => void
  disabled?: boolean
}

export const MaintenanceForm: FC<Props> = ({ id, form, today, onSubmit, disabled = false }) => {
  const { values, errors, setField, submit } = form

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit(onSubmit)
  }

  return (
    <form id={id} className="maintenance-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="maintenance-form__section" disabled={disabled}>
        <FormField className="maintenance-form__field" label="Car" required error={errors.carId}>
          {(control) => (
            <CarSelect
              {...control}
              value={values.carId}
              onChange={(value) => setField('carId', value)}
            />
          )}
        </FormField>
        <FormField
          className="maintenance-form__field"
          label="What was done"
          required
          error={errors.type}
        >
          {(control) => (
            <Select
              {...control}
              options={TYPE_OPTIONS}
              placeholder="Choose a service"
              value={values.type}
              onChange={(value) => setField('type', value as MaintenanceType)}
            />
          )}
        </FormField>
        <FormField className="maintenance-form__field" label="Date" required error={errors.date}>
          {(control) => (
            <DatePicker
              {...control}
              max={today}
              value={values.date}
              onChange={(value) => setField('date', value)}
            />
          )}
        </FormField>
        <FormField
          className="maintenance-form__field"
          label="Odometer"
          required
          error={errors.odometer}
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              min={0}
              suffix="km"
              value={values.odometer}
              onChange={(event) => setField('odometer', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="maintenance-form__field" label="Cost" error={errors.cost}>
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="decimal"
              min={0}
              suffix="₴"
              value={values.cost}
              onChange={(event) => setField('cost', event.target.value)}
            />
          )}
        </FormField>
        <FormField
          className="maintenance-form__field maintenance-form__field--wide"
          label="Note"
          error={errors.note}
        >
          {(control) => (
            <Textarea
              {...control}
              rows={3}
              maxLength={MAX_NOTE_LENGTH}
              showCount
              placeholder="Parts, service station, anything worth remembering"
              value={values.note}
              onChange={(event) => setField('note', event.target.value)}
            />
          )}
        </FormField>
      </fieldset>
    </form>
  )
}
