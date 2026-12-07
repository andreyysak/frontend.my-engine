import { useCallback, useId, useState } from 'react'
import type { FC } from 'react'
import { MAINTENANCE_TYPE_LABELS } from '@shared/types'
import { toIsoDate } from '@shared/utils/format.ts'
import { useCars } from '@/features/cars'
import { MaintenanceForm } from '@/features/maintenance/components/maintenance-form'
import { useMaintenanceForm } from '@/features/maintenance/hooks/use-maintenance-form.ts'
import {
  createMaintenanceForm,
  hasIntervalInput,
  resolveServiceInterval,
  toMaintenancePayload,
} from '@/features/maintenance/model/maintenance-form.ts'
import type { MaintenanceFormValues } from '@/features/maintenance/model/maintenance-form.ts'
import { useAddMaintenance } from '@/features/maintenance/queries/maintenance.mutations.ts'
import {
  useMaintenanceHistory,
  useReminders,
} from '@/features/maintenance/queries/maintenance.queries.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

interface Props {
  open: boolean
  onClose: () => void
  carId?: string
}

const MaintenanceFormModalContent: FC<Omit<Props, 'open'>> = ({ onClose, carId }) => {
  const formId = useId()
  const toast = useToast()
  const [today] = useState(() => toIsoDate())
  const { data: cars } = useCars()
  const { data: history } = useMaintenanceHistory('all')
  const { data: reminders } = useReminders()
  const { mutate, isPending } = useAddMaintenance()

  const resolveContext = useCallback(
    (values: MaintenanceFormValues) => ({
      today,
      minOdometer: Math.max(
        0,
        ...(history ?? [])
          .filter((record) => record.carId === values.carId)
          .map((record) => record.odometer),
      ),
    }),
    [history, today],
  )

  const form = useMaintenanceForm(() => {
    const car =
      cars?.find((item) => item.id === carId) ?? (cars?.length === 1 ? cars[0] : undefined)
    return createMaintenanceForm(car?.id ?? '', today, car?.mileage)
  }, resolveContext)

  const currentInterval = reminders?.find(
    (reminder) => reminder.carId === form.values.carId && reminder.type === form.values.type,
  )?.interval

  const handleSubmit = (values: MaintenanceFormValues) => {
    if (isPending) return
    mutate(
      {
        data: toMaintenancePayload(values),
        interval: hasIntervalInput(values) ? resolveServiceInterval(values, currentInterval) : null,
      },
      {
        onSuccess: (record) => {
          toast.success(`${MAINTENANCE_TYPE_LABELS[record.items[0].type]} saved`)
          onClose()
        },
        onError: () => toast.error('Could not save the record. Try again'),
      },
    )
  }

  return (
    <Modal
      open
      onClose={isPending ? () => undefined : onClose}
      closeOnOverlay={!isPending}
      size="lg"
      title="Add service record"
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
      <MaintenanceForm
        id={formId}
        form={form}
        today={today}
        currentInterval={currentInterval}
        onSubmit={handleSubmit}
        disabled={isPending}
      />
    </Modal>
  )
}

export const MaintenanceFormModal: FC<Props> = ({ open, onClose, carId }) => {
  if (!open) return null
  return <MaintenanceFormModalContent onClose={onClose} carId={carId} />
}
