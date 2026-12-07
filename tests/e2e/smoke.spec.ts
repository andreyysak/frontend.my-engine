import { expect, test } from '@playwright/test'

test('opens the dashboard', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle(/My Engine/)
  await expect(page.getByRole('link', { name: /My Engine/ }).first()).toBeVisible()
})
