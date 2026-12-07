import './index.scss'
import {
  AnalyticsCarSelect,
  AnalyticsMaintenanceReminder,
  AnalyticsStats,
} from '@/features/analytics'

export const AnalyticsPage = () => {
  return (
    <section className="analytics">
      <AnalyticsCarSelect />
      <AnalyticsStats />
      <div className="analytics__row">
        <AnalyticsMaintenanceReminder />
      </div>
    </section>
  )
}
