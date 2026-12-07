import './index.scss'
import { MaintenanceReminders } from '@/features/maintenance'
import { PageHeader } from '@shared/components/ui/page-header'

export const MaintenancePage = () => {
  return (
    <section className="maintenance">
      <PageHeader title="Maintenance" description="Service schedule and history for your cars" />
      <MaintenanceReminders carId="all" />
    </section>
  )
}
