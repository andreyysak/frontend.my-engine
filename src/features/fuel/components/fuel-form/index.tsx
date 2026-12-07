import './index.scss'
import type { FC, FormEvent } from 'react'
import type { Car, FuelLogKind, LiquidFuel } from '@shared/types'
import { FUEL_LOG_KIND_LABELS, LIQUID_FUEL_LABELS } from '@shared/types'
import { CarSelect } from '@/features/cars'
import type { FuelFormState } from '@/features/fuel/hooks/use-fuel-form.ts'
import type { FuelFormValues } from '@/features/fuel/model/fuel-form.ts'
import { getFuels, getLogKinds } from '@/features/fuel/model/fuel-form.ts'
import { Checkbox } from '@shared/components/ui/checkbox'
import { CoreInput } from '@shared/components/ui/core-input'
import { DatePicker } from '@shared/components/ui/date-picker'
import { FormField } from '@shared/components/ui/form-field'
import { SegmentedControl } from '@shared/components/ui/segmented-control'
import { Select } from '@shared/components/ui/select'
import { getCurrencySymbol } from '@shared/utils/format.ts'

interface Props {
  id: string
  form: FuelFormState
  cars: Car[]
  today: string
  onSubmit: (values: FuelFormValues) => void
  disabled?: boolean
}

export const FuelForm: FC<Props> = ({ id, form, cars, today, onSubmit, disabled = false }) => {
  const { values, errors, setField, setCar, submit } = form
  const car = cars.find((item) => item.id === values.carId)
  const kinds = getLogKinds(car)
  const fuels = getFuels(car)
  const isRefuel = values.kind === 'refuel'
  const unit = isRefuel ? 'L' : 'kWh'
  const currency = getCurrencySymbol()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit(onSubmit)
  }

  return (
    <form id={id} className="fuel-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="fuel-form__grid" disabled={disabled}>
        <FormField className="fuel-form__field" label="Car" required error={errors.carId}>
          {(control) => (
            <CarSelect
              {...control}
              value={values.carId}
              onChange={(carId) => setCar(cars.find((item) => item.id === carId))}
            />
          )}
        </FormField>
        <FormField className="fuel-form__field" label="Date" required error={errors.date}>
          {(control) => (
            <DatePicker
              {...control}
              max={today}
              value={values.date}
              onChange={(value) => setField('date', value)}
            />
          )}
        </FormField>
        {kinds.length > 1 && (
          <SegmentedControl
            className="fuel-form__field fuel-form__field--wide"
            fullWidth
            options={kinds.map((kind) => ({ value: kind, label: FUEL_LOG_KIND_LABELS[kind] }))}
            value={values.kind}
            onChange={(kind: FuelLogKind) => setField('kind', kind)}
            aria-label="Record type"
          />
        )}
        {isRefuel && fuels.length > 1 && (
          <FormField
            className="fuel-form__field fuel-form__field--wide"
            label="Fuel"
            required
            error={errors.fuel}
          >
            {(control) => (
              <Select
                {...control}
                options={fuels.map((fuel) => ({ value: fuel, label: LIQUID_FUEL_LABELS[fuel] }))}
                value={values.fuel}
                onChange={(value) => setField('fuel', value as LiquidFuel)}
              />
            )}
          </FormField>
        )}
        <FormField
          className="fuel-form__field"
          label={isRefuel ? 'Liters' : 'Energy'}
          required
          error={errors.amount}
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              suffix={unit}
              value={values.amount}
              onChange={(event) => setField('amount', event.target.value)}
            />
          )}
        </FormField>
        <FormField
          className="fuel-form__field"
          label={`Price per ${isRefuel ? 'liter' : 'kWh'}`}
          required
          error={errors.unitPrice}
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              suffix={`${currency}/${unit}`}
              value={values.unitPrice}
              onChange={(event) => setField('unitPrice', event.target.value)}
            />
          )}
        </FormField>
        <FormField
          className="fuel-form__field fuel-form__field--wide"
          label="Total"
          error={errors.total}
          hint="Calculated from the amount and price, or enter it to get the price"
        >
          {(control) => (
            <CoreInput
              {...control}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              suffix={currency}
              value={values.total}
              onChange={(event) => setField('total', event.target.value)}
            />
          )}
        </FormField>
        <FormField className="fuel-form__field" label="Odometer" required error={errors.odometer}>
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
        <FormField className="fuel-form__field" label="Station">
          {(control) => (
            <CoreInput
              {...control}
              placeholder={isRefuel ? 'OKKO, WOG, ...' : 'Home charger, Supercharger, ...'}
              maxLength={60}
              value={values.station}
              onChange={(event) => setField('station', event.target.value)}
            />
          )}
        </FormField>
        {isRefuel && (
          <Checkbox
            className="fuel-form__field fuel-form__field--wide"
            label="Full tank"
            description="Needed to calculate consumption between full refuels"
            checked={values.isFullTank}
            onChange={(event) => setField('isFullTank', event.target.checked)}
          />
        )}
      </fieldset>
    </form>
  )
}
