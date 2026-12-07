import type { ExpenseCategory, MonthlyExpense } from '@shared/types'
import { EXPENSE_CATEGORIES } from '@shared/types'

export const formatCompact = (value: number) =>
  value >= 1000
    ? `${(value / 1000).toLocaleString('uk-UA', { maximumFractionDigits: 1 })}k`
    : `${value}`

const toMonthDate = (month: string) => new Date(`${month}-01T00:00:00`)

export const formatMonthShort = (month: string) =>
  toMonthDate(month).toLocaleString('en', { month: 'short' })

export const formatMonthLong = (month: string) =>
  toMonthDate(month).toLocaleString('en', { month: 'long', year: 'numeric' })

export const getExpenseTotal = (expense: MonthlyExpense, categories = EXPENSE_CATEGORIES) =>
  categories.reduce((sum, category: ExpenseCategory) => sum + expense[category], 0)

export const getCategoryTotals = (expenses: MonthlyExpense[]) =>
  Object.fromEntries(
    EXPENSE_CATEGORIES.map((category) => [
      category,
      expenses.reduce((sum, expense) => sum + expense[category], 0),
    ]),
  ) as Record<ExpenseCategory, number>
