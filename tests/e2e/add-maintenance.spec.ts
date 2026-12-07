import { expect, test } from '@playwright/test'

test('adds a service record and recalculates the status', async ({ page }) => {
  await page.goto('/maintenance?car=car-1')
  const reminder = page.locator('.reminder-row').filter({ hasText: 'Brake pads' })
  await expect(reminder).toContainText('Overdue')

  await page.getByRole('button', { name: 'Add record' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add service record' })
  await expect(dialog.getByRole('combobox', { name: /Car/ })).toHaveText(/Toyota Camry 2018/)

  await dialog.getByRole('combobox', { name: /What was done/ }).click()
  await page.getByRole('option', { name: 'Brake pads' }).click()
  await dialog.getByRole('spinbutton', { name: /Odometer/ }).fill('84300')
  await dialog.getByRole('spinbutton', { name: /Cost/ }).fill('3500')
  await dialog.getByRole('textbox', { name: 'Note' }).fill('E2E front pads')
  await dialog.getByRole('spinbutton', { name: /^Every/ }).fill('30000')
  await expect(dialog.getByText(/Next service at 114\s300\skm/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('status').filter({ hasText: /saved/i })).toBeVisible()

  const row = page
    .getByRole('table', { name: 'Service history' })
    .getByRole('row')
    .filter({ hasText: /84\s300\skm/ })
  await expect(row).toContainText('Brake pads')
  await expect(row).toContainText(/3\s500/)

  await expect(reminder).toContainText('OK')
  await expect(reminder).not.toContainText('Overdue')
})
