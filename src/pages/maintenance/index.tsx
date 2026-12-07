import './index.scss'
import { CarSelect } from '@/features/cars'
import { MaintenanceHistory, MaintenanceReminders, useMaintenanceCar } from '@/features/maintenance'
import { PageHeader } from '@shared/components/ui/page-header'

export const MaintenancePage = () => {
  const { carId, setCarId } = useMaintenanceCar()

  return (
    <section className="maintenance">
      <PageHeader title="Maintenance" description="Service schedule and history for your cars" />
      <CarSelect
        className="maintenance__car-select"
        includeAll
        value={carId}
        onChange={setCarId}
        aria-label="Filter by car"
      />
      <MaintenanceReminders carId={carId} />
      <MaintenanceHistory carId={carId} />
    </section>
  )
}
