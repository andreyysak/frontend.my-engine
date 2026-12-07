import { useId } from 'react'
import type { FC } from 'react'
import { useAddCar } from '@/features/cars'
import { CarForm } from '@/features/garage/components/car-form'
import { useCarForm } from '@/features/garage/hooks/use-car-form.ts'
import type { CarPayload } from '@/features/garage/model/car-form.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

interface Props {
  open: boolean
  onClose: () => void
}

const CarFormModalContent: FC<Omit<Props, 'open'>> = ({ onClose }) => {
  const formId = useId()
  const form = useCarForm()
  const toast = useToast()
  const { mutate, isPending } = useAddCar()

  const handleSubmit = (payload: CarPayload) => {
    if (isPending) return
    mutate(payload, {
      onSuccess: (car) => {
        toast.success(`${car.brand} ${car.model} added to the garage`)
        onClose()
      },
      onError: () => toast.error('Could not save the car. Try again'),
    })
  }

  return (
    <Modal
      open
      onClose={isPending ? () => undefined : onClose}
      closeOnOverlay={!isPending}
      size="lg"
      title="Add car"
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

export const CarFormModal: FC<Props> = ({ open, onClose }) => {
  if (!open) return null
  return <CarFormModalContent onClose={onClose} />
}
