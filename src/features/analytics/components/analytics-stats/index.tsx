import './index.scss'
import { AnalyticsKpi } from '@/features/analytics/components/analytics-kpi'
import { useAnalytics } from '@/features/analytics/queries/analytics.queries.ts'

export const AnalyticsStats = () => {
  const { data: kpis, isError, isLoading } = useAnalytics()

  if (isLoading) return <div className="analytics-stats__loading">Loading...</div>
  if (isError) return <div className="analytics-stats__error">Error to fetch</div>

  return (
    <div className="analytics-stats">
      {kpis?.map((stat) => (
        <AnalyticsKpi data={stat} key={stat.id} />
      ))}
    </div>
  )
}
