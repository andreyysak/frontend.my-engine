import './index.scss'
import { AnalyticsCarSelect, AnalyticsStats } from '@/features/analytics'

export const AnalyticsPage = () => {
  return (
    <section className="analytics">
      <AnalyticsCarSelect />
      <AnalyticsStats />
    </section>
  )
}
