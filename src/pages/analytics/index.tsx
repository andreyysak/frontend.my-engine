import './index.scss'
import {
  AnalyticsCarSelect,
  AnalyticsExpensesBreakdown,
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
      <div className="analytics__row">
        <AnalyticsExpensesBreakdown />
      </div>
    </section>
  )
}
