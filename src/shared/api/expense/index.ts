import type { MonthlyExpense } from '@shared/types'
import { EXPENSE_CATEGORIES } from '@shared/types'
import { monthlyExpensesByCar } from '@/mocks'
import { delay } from '@shared/utils/delay.ts'

const sumByMonth = (lists: MonthlyExpense[][]): MonthlyExpense[] => {
  const byMonth = new Map<string, MonthlyExpense>()

  lists.flat().forEach((expense) => {
    const current = byMonth.get(expense.month) ?? {
      month: expense.month,
      fuel: 0,
      maintenance: 0,
      repair: 0,
      other: 0,
    }
    EXPENSE_CATEGORIES.forEach((category) => {
      current[category] += expense[category]
    })
    byMonth.set(expense.month, current)
  })

  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month))
}

export const getMonthlyExpenses = async (
  carId: string | 'all' = 'all',
  months = 12,
): Promise<MonthlyExpense[]> => {
  await delay()
  const source =
    carId === 'all'
      ? sumByMonth(Object.values(monthlyExpensesByCar))
      : sumByMonth([monthlyExpensesByCar[carId] ?? []])
  return source.slice(-months)
}
