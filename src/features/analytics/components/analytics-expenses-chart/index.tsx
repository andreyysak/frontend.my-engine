import './index.scss'
import { useMemo } from 'react'
import { cx } from '@shared/utils/cx'
import { useMonthlyExpenses } from '@/features/analytics/queries/analytics.queries.ts'
import { useAnalyticsStore } from '@/features/analytics/store/analytics.store.ts'
import {
  formatCompact,
  formatMonthLong,
  formatMonthShort,
  getExpenseTotal,
} from '@/features/analytics/utils/format.ts'
import { formatCurrency } from '@shared/utils/format.ts'
import { BarChart } from '@shared/components/ui/bar-chart'
import type { BarChartItem } from '@shared/components/ui/bar-chart'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { Skeleton } from '@shared/components/ui/skeleton'
import { WalletIcon } from '@shared/components/ui/icons.tsx'
import { ErrorState } from '@shared/components/ui/error-state'

const CHART_HEIGHT = 200
const COMPACT_MONTHS = 6

export const AnalyticsExpensesChart = () => {
  const carId = useAnalyticsStore((state) => state.carId)
  const {
    data: expenses,
    isError,
    isLoading,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useMonthlyExpenses(carId)

  const items = useMemo<BarChartItem[]>(
    () =>
      (expenses ?? []).map((expense) => ({
        key: expense.month,
        label: formatMonthShort(expense.month),
        hint: formatMonthLong(expense.month),
        value: getExpenseTotal(expense),
      })),
    [expenses],
  )

  const hasData = items.some((item) => item.value > 0)

  const renderContent = () => {
    if (isLoading) return <Skeleton variant="rect" width="100%" height={CHART_HEIGHT + 24} />

    if (isError) {
      return (
        <ErrorState
          title="Failed to load expenses"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      )
    }

    if (!hasData) {
      return (
        <EmptyState
          size="sm"
          icon={<WalletIcon />}
          title="No expenses yet"
          description="Add a refuel or a service record to see your spending"
        />
      )
    }

    return (
      <BarChart
        data={items}
        color="orange"
        activeKey={items.at(-1)?.key}
        height={CHART_HEIGHT}
        compactCount={COMPACT_MONTHS}
        formatValue={formatCurrency}
        formatTick={formatCompact}
        aria-label="Expenses by month"
      />
    )
  }

  return (
    <Card
      className={cx(
        'analytics-expenses-chart',
        isPlaceholderData && 'analytics-expenses-chart--stale',
      )}
      title="Expenses by month"
      description={`Last ${items.length || 12} months`}
    >
      {renderContent()}
    </Card>
  )
}
