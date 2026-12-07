import { useId } from 'react'
import type { FC } from 'react'
import type { Car } from '@shared/types'
import { getCarTitle, useAddCar, useUpdateCar } from '@/features/cars'
import { CarForm } from '@/features/garage/components/car-form'
import { useCarForm } from '@/features/garage/hooks/use-car-form.ts'
import { EMPTY_CAR_FORM, fromCar } from '@/features/garage/model/car-form.ts'
import type { CarPayload } from '@/features/garage/model/car-form.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

interface Props {
  open: boolean
  onClose: () => void
  car?: Car | null
}

const CarFormModalContent: FC<Omit<Props, 'open'>> = ({ onClose, car }) => {
  const formId = useId()
  const form = useCarForm(car ? fromCar(car) : EMPTY_CAR_FORM)
  const toast = useToast()
  const addCar = useAddCar()
  const updateCar = useUpdateCar()
  const isPending = addCar.isPending || updateCar.isPending
  const onError = () => toast.error('Could not save the car. Try again')

  const handleSubmit = (payload: CarPayload) => {
    if (isPending) return

    if (car) {
      updateCar.mutate(
        { id: car.id, data: payload },
        {
          onSuccess: () => {
            toast.success('Changes saved')
            onClose()
          },
          onError,
        },
      )
      return
    }

    addCar.mutate(payload, {
      onSuccess: (created) => {
        toast.success(`${created.brand} ${created.model} added to the garage`)
        onClose()
      },
      onError,
    })
  }

  return (
    <Modal
      open
      onClose={isPending ? () => undefined : onClose}
      closeOnOverlay={!isPending}
      size="lg"
      title={car ? `Edit ${getCarTitle(car)}` : 'Add car'}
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
      <CarForm id={formId} form={form} onSubmit={handleSubmit} disabled={isPending} />
    </Modal>
  )
}

export const CarFormModal: FC<Props> = ({ open, onClose, car }) => {
  if (!open) return null
  return <CarFormModalContent key={car?.id ?? 'new'} onClose={onClose} car={car} />
}
