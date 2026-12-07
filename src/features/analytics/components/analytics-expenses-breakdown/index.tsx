import './index.scss'
import { useMemo } from 'react'
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_COLORS, EXPENSE_CATEGORY_LABELS } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { useMonthlyExpenses } from '@/features/analytics/queries/analytics.queries.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import { getCategoryTotals } from '@/features/analytics/utils/format.ts'
import { formatCurrency } from '@shared/utils/format.ts'
import { Card } from '@shared/components/ui/card'
import { DonutChart } from '@shared/components/ui/donut-chart'
import type { DonutChartSegment } from '@shared/components/ui/donut-chart'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Skeleton } from '@shared/components/ui/skeleton'
import { WalletIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'

const CHART_SIZE = 168

export const AnalyticsExpensesBreakdown = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const {
    data: expenses,
    isError,
    isLoading,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useMonthlyExpenses(carId)

  const segments = useMemo<DonutChartSegment[]>(() => {
    const totals = getCategoryTotals(expenses ?? [])
    return EXPENSE_CATEGORIES.map((category) => ({
      key: category,
      label: EXPENSE_CATEGORY_LABELS[category],
      color: EXPENSE_CATEGORY_COLORS[category],
      value: totals[category],
    }))
  }, [expenses])

  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="analytics-expenses-breakdown__loading">
          <Skeleton variant="circle" width={CHART_SIZE} height={CHART_SIZE} />
          <Skeleton variant="text" lines={4} />
        </div>
      )
    }

    if (isError) {
      return (
        <ErrorState
          title="Failed to load expenses"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      )
    }

    if (total <= 0) {
      return (
        <EmptyState
          size="sm"
          icon={<WalletIcon />}
          title="No expenses yet"
          description="Spending by category will appear here"
        />
      )
    }

    return (
      <DonutChart
        segments={segments}
        size={CHART_SIZE}
        formatValue={formatCurrency}
        aria-label={`Expenses by category, total ${formatCurrency(total)}`}
        center={
          <>
            <span className="analytics-expenses-breakdown__total">{formatCurrency(total)}</span>
            <span className="analytics-expenses-breakdown__caption">Total</span>
          </>
        }
      />
    )
  }

  return (
    <Card
      className={cx(
        'analytics-expenses-breakdown',
        isPlaceholderData && 'analytics-expenses-breakdown--stale',
      )}
      title="Expenses by category"
      description={`Last ${expenses?.length || 12} months`}
    >
      {renderContent()}
    </Card>
  )
}
