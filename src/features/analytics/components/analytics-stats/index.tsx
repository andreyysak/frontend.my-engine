import './index.scss'
import { cx } from '@shared/utils/cx'
import { AnalyticsKpi } from '@/features/analytics/components/analytics-kpi'
import { useAnalytics } from '@/features/analytics/queries/analytics.queries.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import { ErrorState } from '@shared/components/ui/error-state'
import { Skeleton } from '@shared/components/ui/skeleton'

const SKELETON_COUNT = 4

export const AnalyticsStats = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const {
    data: kpis,
    isError,
    isLoading,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useAnalytics(carId)

  if (isLoading) {
    return (
      <div className="analytics-stats" aria-busy="true" aria-label="Loading statistics">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="analytics-stats__skeleton" height={78} />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load statistics"
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    )
  }

  return (
    <div className={cx('analytics-stats', isPlaceholderData && 'analytics-stats--stale')}>
      {kpis?.map((stat) => (
        <AnalyticsKpi data={stat} key={stat.id} />
      ))}
    </div>
  )
}
