import './index.scss'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useAnalyticsStore } from '@/features/analytics'
import {
  OverdueBanner,
  getCarTitle,
  useCar,
  useDeleteCar,
  useSelectedCarStore,
} from '@/features/cars'
import { CarFuelPanel } from '@/features/fuel'
import { CarFormModal, CarHeader, CarHeaderSkeleton, CarTabs } from '@/features/garage'
import {
  MaintenanceFormModal,
  MaintenanceHistory,
  MaintenanceReminders,
} from '@/features/maintenance'
import { CarTripsPanel } from '@/features/trips'
import { ConfirmDialog } from '@shared/components/ui/confirm-dialog'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { CarIcon, PlusIcon } from '@shared/components/ui/icons.tsx'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

export const CarDetailsPage = () => {
  const { carId = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: car, isLoading, isError } = useCar(carId)
  const deleteCar = useDeleteCar()
  const [isEditOpen, setEditOpen] = useState(false)
  const [isDeleteOpen, setDeleteOpen] = useState(false)
  const [isRecordOpen, setRecordOpen] = useState(false)

  const handleDelete = () => {
    if (!car) return

    deleteCar.mutate(car.id, {
      onSuccess: () => {
        const { selectedCarId, selectCar } = useSelectedCarStore.getState()
        if (selectedCarId === car.id) selectCar(null)

        const analytics = useAnalyticsStore.getState()
        if (analytics.carId === car.id) analytics.setCarId('all')

        toast.success(`${getCarTitle(car)} deleted`)
        navigate('/garage', { replace: true })
      },
      onError: () => {
        toast.error('Could not delete the car. Try again')
        setDeleteOpen(false)
      },
    })
  }

  if (isLoading) {
    return (
      <section className="car-details">
        <CarHeaderSkeleton />
      </section>
    )
  }

  if (isError || !car) {
    return (
      <section className="car-details">
        <EmptyState
          icon={<CarIcon />}
          title={isError ? 'Failed to load the car' : 'Car not found'}
          description={
            isError ? 'Try again a bit later' : 'It may have been deleted or the link is wrong'
          }
          action={<CoreButton onClick={() => navigate('/garage')}>Back to garage</CoreButton>}
        />
      </section>
    )
  }

  return (
    <section className="car-details">
      <CarHeader car={car} onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <OverdueBanner carId={car.id} />
      <CarTabs
        car={car}
        panels={{
          maintenance: (
            <div className="car-details__maintenance">
              <CoreButton
                className="car-details__add-record"
                variant="secondary"
                icon={<PlusIcon />}
                onClick={() => setRecordOpen(true)}
              >
                Add service record
              </CoreButton>
              <MaintenanceReminders carId={car.id} title="Reminders" />
              <MaintenanceHistory carId={car.id} />
            </div>
          ),
          fuel: <CarFuelPanel carId={car.id} />,
          trips: <CarTripsPanel carId={car.id} />,
        }}
      />
      <MaintenanceFormModal
        open={isRecordOpen}
        onClose={() => setRecordOpen(false)}
        carId={car.id}
      />
      <CarFormModal open={isEditOpen} onClose={() => setEditOpen(false)} car={car} />
      <ConfirmDialog
        open={isDeleteOpen}
        title={`Delete ${getCarTitle(car)}?`}
        description="The car will be removed from your garage. This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        loading={deleteCar.isPending}
        onConfirm={handleDelete}
        onCancel={() => !deleteCar.isPending && setDeleteOpen(false)}
      />
    </section>
  )
}
