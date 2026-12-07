import { expect, test } from '@playwright/test'

test('adds a car and opens its page', async ({ page }) => {
  await page.goto('/garage')
  await expect(page.getByRole('link', { name: /Toyota Camry 2018/ })).toBeVisible()

  await page.getByRole('button', { name: 'Add car' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add car' })
  await expect(dialog).toBeVisible()

  await dialog.getByRole('combobox', { name: 'Vehicle type' }).click()
  await page.getByRole('option', { name: 'Motorcycle' }).click()
  await dialog.getByRole('textbox', { name: /Brand/ }).fill('Honda')
  await dialog.getByRole('textbox', { name: /Model/ }).fill('CB500X')
  await dialog.getByRole('spinbutton', { name: /Year/ }).fill('2022')
  await dialog.getByRole('spinbutton', { name: /Mileage/ }).fill('12500')
  await dialog.getByRole('button', { name: 'Save' }).click()

  await expect(dialog).toBeHidden()
  await expect(
    page.getByRole('status').filter({ hasText: 'Honda CB500X added to the garage' }),
  ).toBeVisible()

  const card = page.getByRole('link', { name: /Honda CB500X 2022/ })
  await expect(card).toBeVisible()
  await card.click()

  await expect(page).toHaveURL(/\/garage\/[\w-]+$/)
  await expect(page.getByRole('heading', { name: 'Honda CB500X 2022', level: 1 })).toBeVisible()
  await expect(page.getByText(/Motorcycle · 12\s500\skm/)).toBeVisible()
})
