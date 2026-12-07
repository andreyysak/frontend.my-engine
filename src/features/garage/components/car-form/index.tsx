import './index.scss'
import type { FC, FormEvent } from 'react'
import type { CarType, DriveType, GearboxType, PowertrainType } from '@shared/types'
import {
  CAR_TYPE_LABELS,
  DRIVE_LABELS,
  GEARBOX_LABELS,
  POWERTRAIN_LABELS,
  hasCombustionEngine,
  hasTractionBattery,
} from '@shared/types'
import { hasDriveChoice } from '@/features/garage/model/car-form.ts'
import type { CarPayload } from '@/features/garage/model/car-form.ts'
import type { CarFormState } from '@/features/garage/hooks/use-car-form.ts'
import { CoreInput } from '@shared/components/ui/core-input'
import { FormField } from '@shared/components/ui/form-field'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'

const CURRENT_YEAR = new Date().getFullYear()

const toOptions = <T extends string>(labels: Record<T, string>): SelectOption[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }))

const TYPE_OPTIONS = toOptions(CAR_TYPE_LABELS)
const POWERTRAIN_OPTIONS = toOptions(POWERTRAIN_LABELS)
const GEARBOX_OPTIONS = toOptions(GEARBOX_LABELS)
const DRIVE_OPTIONS = toOptions(DRIVE_LABELS)
const VIN_LENGTH = 17

interface Props {
  id: string
  form: CarFormState
  onSubmit: (payload: CarPayload) => void
  disabled?: boolean
}

export const CarForm: FC<Props> = ({ id, form, onSubmit, disabled = false }) => {
  const { values, errors, setField, submit } = form

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit(onSubmit)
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
        <FormField className="car-form__field" label="Brand" required error={errors.brand}>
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
        <FormField className="car-form__field" label="Model" required error={errors.model}>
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
        <FormField className="car-form__field" label="Year" required error={errors.year}>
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
        <FormField className="car-form__field" label="Mileage" required error={errors.mileage}>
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
      <fieldset className="car-form__section" disabled={disabled}>
        <legend className="car-form__legend">Specs</legend>
        <FormField className="car-form__field" label="Powertrain">
          {(control) => (
            <Select
              {...control}
              options={POWERTRAIN_OPTIONS}
              value={values.powertrain}
              onChange={(value) => setField('powertrain', value as PowertrainType)}
            />
          )}
        </FormField>
        <FormField className="car-form__field" label="Power" error={errors.power}>
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="numeric"
              min={0}
              suffix="hp"
              value={values.power}
              onChange={(event) => setField('power', event.target.value)}
            />
          )}
        </FormField>
        {hasCombustionEngine(values.powertrain) && (
          <FormField className="car-form__field" label="Engine volume" error={errors.volume}>
            {(control) => (
              <CoreInput
                {...control}
                type="number"
                inputMode="decimal"
                min={0}
                step={0.1}
                suffix="L"
                value={values.volume}
                onChange={(event) => setField('volume', event.target.value)}
              />
            )}
          </FormField>
        )}
        {hasTractionBattery(values.powertrain) && (
          <>
            <FormField
              className="car-form__field"
              label="Battery capacity"
              error={errors.batteryCapacity}
            >
              {(control) => (
                <CoreInput
                  {...control}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  suffix="kWh"
                  value={values.batteryCapacity}
                  onChange={(event) => setField('batteryCapacity', event.target.value)}
                />
              )}
            </FormField>
            <FormField
              className="car-form__field"
              label="Electric range"
              error={errors.batteryRange}
            >
              {(control) => (
                <CoreInput
                  {...control}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  suffix="km"
                  value={values.batteryRange}
                  onChange={(event) => setField('batteryRange', event.target.value)}
                />
              )}
            </FormField>
          </>
        )}
        <FormField className="car-form__field" label="Gearbox">
          {(control) => (
            <Select
              {...control}
              options={GEARBOX_OPTIONS}
              value={values.gearbox}
              onChange={(value) => setField('gearbox', value as GearboxType)}
            />
          )}
        </FormField>
        {hasDriveChoice(values.type) && (
          <FormField className="car-form__field" label="Drive">
            {(control) => (
              <Select
                {...control}
                options={DRIVE_OPTIONS}
                value={values.drive}
                onChange={(value) => setField('drive', value as DriveType)}
              />
            )}
          </FormField>
        )}
        <FormField
          className="car-form__field car-form__field--wide"
          label="VIN"
          error={errors.vin}
          hint={`${VIN_LENGTH} characters, optional`}
        >
          {(control) => (
            <CoreInput
              {...control}
              className="car-form__vin"
              autoComplete="off"
              maxLength={VIN_LENGTH}
              value={values.vin}
              onChange={(event) => setField('vin', event.target.value.toUpperCase())}
            />
          )}
        </FormField>
      </fieldset>
    </form>
  )
}
