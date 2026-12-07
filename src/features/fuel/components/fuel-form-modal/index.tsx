import { useCallback, useId, useState } from 'react'
import type { FC } from 'react'
import { FUEL_LOG_KIND_LABELS } from '@shared/types'
import { toIsoDate } from '@shared/utils/format.ts'
import { getCarTitle, useCars } from '@/features/cars'
import { FuelForm } from '@/features/fuel/components/fuel-form'
import { useFuelForm } from '@/features/fuel/hooks/use-fuel-form.ts'
import type { FuelFormValues } from '@/features/fuel/model/fuel-form.ts'
import { createFuelForm, toFuelLogPayload } from '@/features/fuel/model/fuel-form.ts'
import { useAddFuelLog } from '@/features/fuel/queries/fuel.mutations.ts'
import { useFuelRecords } from '@/features/fuel/queries/fuel.queries.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

interface Props {
  open: boolean
  onClose: () => void
  carId?: string
}

const FuelFormModalContent: FC<Omit<Props, 'open'>> = ({ onClose, carId }) => {
  const formId = useId()
  const toast = useToast()
  const [today] = useState(() => toIsoDate())
  const { data: cars = [] } = useCars()
  const { data: records } = useFuelRecords('all')
  const { mutate, isPending } = useAddFuelLog()

  const resolveContext = useCallback(
    (values: FuelFormValues) => ({
      today,
      minOdometer: Math.max(
        0,
        ...(records ?? [])
          .filter((record) => record.carId === values.carId && record.date <= values.date)
          .map((record) => record.odometer),
      ),
    }),
    [records, today],
  )

  const form = useFuelForm(
    () =>
      createFuelForm(
        today,
        cars.find((car) => car.id === carId) ?? (cars.length === 1 ? cars[0] : undefined),
      ),
    resolveContext,
  )

  const handleSubmit = (values: FuelFormValues) => {
    if (isPending) return
    const car = cars.find((item) => item.id === values.carId)
    mutate(toFuelLogPayload(values), {
      onSuccess: (log) => {
        toast.success(
          `${FUEL_LOG_KIND_LABELS[log.kind]} saved${car ? ` for ${getCarTitle(car)}` : ''}`,
        )
        onClose()
      },
      onError: () => toast.error('Could not save the record. Try again'),
    })
  }

  return (
    <Modal
      open
      onClose={isPending ? () => undefined : onClose}
      closeOnOverlay={!isPending}
      size="lg"
      title="Add refuel"
      description="Fields marked with * are required"
      footer={
        <>
          <CoreButton variant="secondary" disabled={isPending} onClick={onClose}>
            Cancel
          </CoreButton>
          <CoreButton type="submit" form={formId} loading={isPending}>
            Save
          </CoreButton>
        </>
      }
    >
      <FuelForm
        id={formId}
        form={form}
        cars={cars}
        today={today}
        onSubmit={handleSubmit}
        disabled={isPending}
      />
    </Modal>
  )
}

export const FuelFormModal: FC<Props> = ({ open, onClose, carId }) => {
  if (!open) return null
  return <FuelFormModalContent onClose={onClose} carId={carId} />
}
