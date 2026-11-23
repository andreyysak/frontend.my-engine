import './index.scss'
import { cx } from '@shared/utils/cx'
import { AnalyticsKpi } from '@/features/analytics/components/analytics-kpi'
import { useAnalytics } from '@/features/analytics/queries/analytics.queries.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'

export const AnalyticsStats = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const { data: kpis, isError, isLoading, isPlaceholderData } = useAnalytics(carId)

  if (isLoading) return <div className="analytics-stats__loading">Loading...</div>
  if (isError) return <div className="analytics-stats__error">Error to fetch</div>

  return (
    <div className={cx('analytics-stats', isPlaceholderData && 'analytics-stats--stale')}>
      {kpis?.map((stat) => (
        <AnalyticsKpi data={stat} key={stat.id} />
      ))}
    </div>
  )
}
