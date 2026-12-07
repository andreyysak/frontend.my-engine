import './index.scss'
import type { FC, FormEvent } from 'react'
import { CarSelect } from '@/features/cars'
import type { TripFormState } from '@/features/trips/hooks/use-trip-form.ts'
import type { TripFormValues } from '@/features/trips/model/trip-form.ts'
import { MAX_TRIP_NOTE_LENGTH } from '@/features/trips/model/trip-form.ts'
import { CoreInput } from '@shared/components/ui/core-input'
import { DatePicker } from '@shared/components/ui/date-picker'
import { FormField } from '@shared/components/ui/form-field'
import { Textarea } from '@shared/components/ui/textarea'

interface Props {
  id: string
  form: TripFormState
  today: string
  odometerPlaceholder?: number
  onSubmit: (values: TripFormValues) => void
  disabled?: boolean
}

export const TripForm: FC<Props> = ({
  id,
  form,
  today,
  odometerPlaceholder,
  onSubmit,
  disabled = false,
}) => {
  const { values, errors, setField, submit } = form

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit(onSubmit)
  }

  return (
    <form id={id} className="trip-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="trip-form__grid" disabled={disabled}>
        <FormField className="trip-form__field" label="Car" required error={errors.carId}>
          {(control) => (
            <CarSelect
              {...control}
              value={values.carId}
              onChange={(value) => setField('carId', value)}
            />
          )}
        </FormField>
        <FormField className="trip-form__field" label="Date" required error={errors.date}>
          {(control) => (
            <DatePicker
              {...control}
              max={today}
              value={values.date}
              onChange={(value) => setField('date', value)}
            />
          )}
        </FormField>
        <FormField className="trip-form__field" label="From" required error={errors.from}>
          {(control) => (
            <CoreInput
              {...control}
              placeholder="Start point"
              maxLength={60}
              value={values.from}
              onChange={(event) => setField('from', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="trip-form__field" label="To" required error={errors.to}>
          {(control) => (
            <CoreInput
              {...control}
              placeholder="Destination"
              maxLength={60}
              value={values.to}
              onChange={(event) => setField('to', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="trip-form__field" label="Distance" required error={errors.distance}>
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="decimal"
              min={0}
              suffix="km"
              value={values.distance}
              onChange={(event) => setField('distance', event.target.value)}
            />
          )}
        </FormField>
        <div className="trip-form__duration">
          <FormField className="trip-form__field" label="Duration, h" error={errors.hours}>
            {(control) => (
              <CoreInput
                {...control}
                type="number"
                inputMode="numeric"
                min={0}
                suffix="h"
                value={values.hours}
                onChange={(event) => setField('hours', event.target.value)}
              />
            )}
          </FormField>
          <FormField className="trip-form__field" label="min" error={errors.minutes}>
            {(control) => (
              <CoreInput
                {...control}
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                suffix="min"
                value={values.minutes}
                onChange={(event) => setField('minutes', event.target.value)}
              />
            )}
          </FormField>
        </div>
        <FormField
          className="trip-form__field"
          label="Odometer after the trip"
          error={errors.odometer}
          hint="Leave empty to use the current mileage"
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              min={0}
              suffix="km"
              placeholder={
                odometerPlaceholder === undefined ? undefined : String(odometerPlaceholder)
              }
              value={values.odometer}
              onChange={(event) => setField('odometer', event.target.value)}
            />
          )}
        </FormField>
        <FormField
          className="trip-form__field trip-form__field--wide"
          label="Note"
          error={errors.note}
        >
          {(control) => (
            <Textarea
              {...control}
              rows={3}
              maxLength={MAX_TRIP_NOTE_LENGTH}
              showCount
              placeholder="Purpose, road conditions, anything worth remembering"
              value={values.note}
              onChange={(event) => setField('note', event.target.value)}
            />
          )}
        </FormField>
      </fieldset>
    </form>
  )
}
