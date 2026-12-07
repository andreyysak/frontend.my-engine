import './index.scss'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useCar } from '@/features/cars'
import { CarFormModal, CarHeader, CarHeaderSkeleton, CarSpecs } from '@/features/garage'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { CarIcon } from '@shared/components/ui/icons.tsx'

export const CarDetailsPage = () => {
  const { carId = '' } = useParams()
  const navigate = useNavigate()
  const { data: car, isLoading, isError } = useCar(carId)
  const [isEditOpen, setEditOpen] = useState(false)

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
      <CarHeader car={car} onEdit={() => setEditOpen(true)} />
      <CarSpecs car={car} />
      <CarFormModal open={isEditOpen} onClose={() => setEditOpen(false)} car={car} />
    </section>
  )
}
