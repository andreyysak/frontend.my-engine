import { useId, useState } from 'react'
import type { FC } from 'react'
import { toIsoDate } from '@shared/utils/format.ts'
import { useCars } from '@/features/cars'
import { TripForm } from '@/features/trips/components/trip-form'
import { useTripForm } from '@/features/trips/hooks/use-trip-form.ts'
import type { TripFormValues } from '@/features/trips/model/trip-form.ts'
import { createTripForm, toTripPayload } from '@/features/trips/model/trip-form.ts'
import { useAddTrip } from '@/features/trips/queries/trips.mutations.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

interface Props {
  open: boolean
  onClose: () => void
  carId?: string
}

const TripFormModalContent: FC<Omit<Props, 'open'>> = ({ onClose, carId }) => {
  const formId = useId()
  const toast = useToast()
  const [today] = useState(() => toIsoDate())
  const { data: cars = [] } = useCars()
  const { mutate, isPending } = useAddTrip()

  const form = useTripForm(() => {
    const car = cars.find((item) => item.id === carId) ?? (cars.length === 1 ? cars[0] : undefined)
    return createTripForm(car?.id ?? '', today)
  }, today)

  const car = cars.find((item) => item.id === form.values.carId)

  const handleSubmit = (values: TripFormValues) => {
    if (isPending) return
    mutate(toTripPayload(values, { fallbackOdometer: car?.mileage ?? 0 }), {
      onSuccess: (trip) => {
        toast.success(`Trip ${trip.from} → ${trip.to} saved`)
        onClose()
      },
      onError: () => toast.error('Could not save the trip. Try again'),
    })
  }

  return (
    <Modal
      open
      onClose={isPending ? () => undefined : onClose}
      closeOnOverlay={!isPending}
      size="lg"
      title="Add trip"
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
      <TripForm
        id={formId}
        form={form}
        today={today}
        odometerPlaceholder={car?.mileage}
        onSubmit={handleSubmit}
        disabled={isPending}
      />
    </Modal>
  )
}

export const TripFormModal: FC<Props> = ({ open, onClose, carId }) => {
  if (!open) return null
  return <TripFormModalContent onClose={onClose} carId={carId} />
}
