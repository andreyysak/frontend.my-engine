import type { PaletteColor } from '../ui'

export type ExpenseCategory = 'fuel' | 'maintenance' | 'repair' | 'other'

export interface MonthlyExpense extends Record<ExpenseCategory, number> {
  month: string
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['fuel', 'maintenance', 'repair', 'other']

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  fuel: 'Fuel',
  maintenance: 'Maintenance',
  repair: 'Repair',
  other: 'Other',
}

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, PaletteColor> = {
  fuel: 'orange',
  maintenance: 'blue',
  repair: 'red',
  other: 'purple',
}
