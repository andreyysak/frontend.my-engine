import type { MonthlyExpense } from '@shared/types'

export const monthlyExpensesByCar: Record<string, MonthlyExpense[]> = {
  'car-1': [
    { month: '2026-01', fuel: 5840, maintenance: 0, repair: 0, other: 620 },
    { month: '2026-02', fuel: 5310, maintenance: 0, repair: 1450, other: 380 },
    { month: '2026-03', fuel: 6120, maintenance: 2150, repair: 0, other: 540 },
    { month: '2026-04', fuel: 6480, maintenance: 0, repair: 0, other: 5400 },
    { month: '2026-05', fuel: 7020, maintenance: 0, repair: 0, other: 710 },
    { month: '2026-06', fuel: 7350, maintenance: 0, repair: 4800, other: 460 },
    { month: '2026-07', fuel: 7910, maintenance: 0, repair: 0, other: 820 },
    { month: '2026-08', fuel: 7047, maintenance: 0, repair: 0, other: 590 },
    { month: '2026-09', fuel: 5928, maintenance: 0, repair: 0, other: 430 },
    { month: '2026-10', fuel: 5480, maintenance: 0, repair: 1200, other: 600 },
    { month: '2026-11', fuel: 6782, maintenance: 0, repair: 0, other: 720 },
    { month: '2026-12', fuel: 6900, maintenance: 0, repair: 900, other: 400 },
  ],
  'car-2': [
    { month: '2026-01', fuel: 2140, maintenance: 0, repair: 0, other: 310 },
    { month: '2026-02', fuel: 1980, maintenance: 1500, repair: 0, other: 260 },
    { month: '2026-03', fuel: 1720, maintenance: 0, repair: 0, other: 420 },
    { month: '2026-04', fuel: 1460, maintenance: 0, repair: 0, other: 380 },
    { month: '2026-05', fuel: 1310, maintenance: 0, repair: 0, other: 540 },
    { month: '2026-06', fuel: 1250, maintenance: 0, repair: 0, other: 290 },
    { month: '2026-07', fuel: 1390, maintenance: 0, repair: 0, other: 7200 },
    { month: '2026-08', fuel: 1420, maintenance: 0, repair: 2600, other: 350 },
    { month: '2026-09', fuel: 1530, maintenance: 0, repair: 0, other: 300 },
    { month: '2026-10', fuel: 1690, maintenance: 0, repair: 0, other: 460 },
    { month: '2026-11', fuel: 1906, maintenance: 0, repair: 1200, other: 500 },
    { month: '2026-12', fuel: 1880, maintenance: 0, repair: 1900, other: 500 },
  ],
}
