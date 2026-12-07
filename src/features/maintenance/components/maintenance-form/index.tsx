import './index.scss'
import type { FC, FormEvent } from 'react'
import type { MaintenanceType, ServiceInterval } from '@shared/types'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { CarSelect } from '@/features/cars'
import type { MaintenanceFormState } from '@/features/maintenance/hooks/use-maintenance-form.ts'
import type { MaintenanceFormValues } from '@/features/maintenance/model/maintenance-form.ts'
import {
  MAX_NOTE_LENGTH,
  getNextServicePreview,
  resolveServiceInterval,
} from '@/features/maintenance/model/maintenance-form.ts'
import { formatDate, formatDistance, getCurrencySymbol } from '@shared/utils/format.ts'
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
  currentInterval?: ServiceInterval
  onSubmit: (values: MaintenanceFormValues) => void
  disabled?: boolean
}

export const MaintenanceForm: FC<Props> = ({
  id,
  form,
  today,
  currentInterval,
  onSubmit,
  disabled = false,
}) => {
  const { values, errors, setField, submit } = form

  const interval = resolveServiceInterval(values, currentInterval)
  const preview = getNextServicePreview(values, interval)
  const previewParts = [
    preview?.odometer !== undefined && `at ${formatDistance(preview.odometer)}`,
    preview?.date && `by ${formatDate(preview.date)}`,
  ].filter(Boolean)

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
              suffix={getCurrencySymbol()}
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
      <fieldset className="maintenance-form__section" disabled={disabled}>
        <legend className="maintenance-form__legend">Next service</legend>
        <FormField
          className="maintenance-form__field"
          label="Every"
          error={errors.intervalDistance}
          hint={currentInterval ? 'Empty fields keep the current interval' : undefined}
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              min={1}
              suffix="km"
              placeholder={currentInterval?.distance ? String(currentInterval.distance) : '10000'}
              value={values.intervalDistance}
              onChange={(event) => setField('intervalDistance', event.target.value)}
            />
          )}
        </FormField>
        <FormField
          className="maintenance-form__field"
          label="Or every"
          error={errors.intervalMonths}
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              min={1}
              suffix="months"
              placeholder={currentInterval?.months ? String(currentInterval.months) : '12'}
              value={values.intervalMonths}
              onChange={(event) => setField('intervalMonths', event.target.value)}
            />
          )}
        </FormField>
        <p className="maintenance-form__preview" aria-live="polite">
          {previewParts.length > 0
            ? `Next service ${previewParts.join(' or ')}${previewParts.length > 1 ? ', whichever comes first' : ''}`
            : 'Set a distance and/or time interval to get a reminder'}
        </p>
      </fieldset>
    </form>
  )
}
