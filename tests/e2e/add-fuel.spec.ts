import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const kpiValue = (page: Page, title: string) =>
  page.locator('.analytics-kpi').filter({ hasText: title }).locator('.analytics-kpi__value')

test('adds a refuel and updates the log and stats', async ({ page }) => {
  await page.goto('/fuel?car=car-1')
  const log = page.getByRole('table', { name: 'Fuel log' })
  await expect(log.getByRole('row').nth(1)).toBeVisible()

  const consumption = kpiValue(page, 'Average consumption')
  const spent = kpiValue(page, 'Spent on fuel this month')
  await expect(consumption).toBeVisible()
  const consumptionBefore = await consumption.textContent()
  const spentBefore = (await spent.count()) ? await spent.textContent() : null

  await page.getByRole('button', { name: 'Add refuel' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add refuel' })
  await expect(dialog.getByRole('combobox', { name: /Car/ })).toHaveText(/Toyota Camry 2018/)
  await expect(dialog.getByRole('checkbox', { name: 'Full tank' })).toBeChecked()

  await dialog.getByRole('spinbutton', { name: /Liters/ }).fill('40')
  await dialog.getByRole('spinbutton', { name: /Price per liter/ }).fill('55')
  await expect(dialog.getByRole('spinbutton', { name: /Total/ })).toHaveValue('2200')
  await dialog.getByRole('spinbutton', { name: /Odometer/ }).fill('84700')
  await dialog.getByRole('textbox', { name: /Station/ }).fill('E2E Station')
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('status').filter({ hasText: 'Refuel saved' })).toBeVisible()

  const row = log.getByRole('row').filter({ hasText: 'E2E Station' })
  await expect(row).toBeVisible()
  await expect(row).toContainText('40 L')
  await expect(row).toContainText('Full')
  await expect(row).toContainText(/2\s200/)

  await expect(spent).toBeVisible()
  await expect(spent).not.toHaveText(spentBefore ?? '')
  await expect(consumption).not.toHaveText(consumptionBefore ?? '')
})
