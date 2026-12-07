import './index.scss'
import { useState } from 'react'
import { CarSelect } from '@/features/cars'
import {
  MaintenanceFormModal,
  MaintenanceHistory,
  MaintenanceReminders,
  useMaintenanceCar,
} from '@/features/maintenance'
import { CoreButton } from '@shared/components/ui/core-button'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon } from '@shared/components/ui/icons.tsx'

export const MaintenancePage = () => {
  const { carId, setCarId } = useMaintenanceCar()
  const [isFormOpen, setFormOpen] = useState(false)

  return (
    <section className="maintenance">
      <PageHeader
        title="Maintenance"
        description="Service schedule and history for your cars"
        actions={
          <CoreButton icon={<PlusIcon />} onClick={() => setFormOpen(true)}>
            Add record
          </CoreButton>
        }
      />
      <CarSelect
        className="maintenance__car-select"
        includeAll
        value={carId}
        onChange={setCarId}
        aria-label="Filter by car"
      />
      <MaintenanceReminders carId={carId} />
      <MaintenanceHistory carId={carId} />
      <MaintenanceFormModal
        open={isFormOpen}
        onClose={() => setFormOpen(false)}
        carId={carId === 'all' ? undefined : carId}
      />
    </section>
  )
}
