import './index.scss'
import { OverdueBanner } from '@/features/cars'
import {
  AnalyticsCarSelect,
  AnalyticsExpensesBreakdown,
  AnalyticsExpensesChart,
  AnalyticsMaintenanceReminder,
  AnalyticsRecentEvents,
  AnalyticsStats,
  useAnalyticsStore,
} from '@/features/analytics'

export const AnalyticsPage = () => {
  const carId = useAnalyticsStore((state) => state.carId)

  return (
    <section className="analytics">
      <AnalyticsCarSelect />
      <OverdueBanner carId={carId} />
      <AnalyticsStats />
      <div className="analytics__row">
        <AnalyticsExpensesChart />
        <AnalyticsMaintenanceReminder />
      </div>
      <div className="analytics__row">
        <AnalyticsExpensesBreakdown />
        <AnalyticsRecentEvents />
      </div>
    </section>
  )
}
