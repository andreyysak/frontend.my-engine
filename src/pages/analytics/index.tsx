import './index.scss'
import {
  AnalyticsCarSelect,
  AnalyticsExpensesChart,
  AnalyticsMaintenanceReminder,
  AnalyticsStats,
} from '@/features/analytics'

export const AnalyticsPage = () => {
  return (
    <section className="analytics">
      <AnalyticsCarSelect />
      <AnalyticsStats />
      <div className="analytics__row">
        <AnalyticsExpensesChart />
        <AnalyticsMaintenanceReminder />
      </div>
    </section>
  )
}
