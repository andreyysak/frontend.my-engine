import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const SECTIONS = [
  { link: 'Fuel', path: '/fuel', heading: 'Fuel' },
  { link: 'Trips', path: '/trips', heading: 'Trips' },
  { link: 'Maintenance', path: '/maintenance', heading: 'Maintenance' },
  { link: 'Garage', path: '/garage', heading: 'Garage' },
]

const navigate = async (page: Page, isMobile: boolean, name: string) => {
  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await menu.getByRole('link', { name }).click()
    await expect(menu).toBeHidden()
    return
  }
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()
}

test('visits every header section', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.getByRole('combobox', { name: 'Car for analytics' })).toBeVisible()

  for (const section of SECTIONS) {
    await navigate(page, isMobile, section.link)
    await expect(page).toHaveURL(section.path)
    await expect(page.getByRole('heading', { name: section.heading, level: 1 })).toBeVisible()
  }

  await page
    .getByRole('link', { name: /My Engine/ })
    .first()
    .click()
  await expect(page).toHaveURL('/')
})

test('shows 404 and returns to the dashboard', async ({ page }) => {
  await page.goto('/no-such-page')

  await expect(page.getByText('Page not found')).toBeVisible()
  await expect(page.getByText('/no-such-page')).toBeVisible()

  await page.getByRole('button', { name: 'Go to dashboard' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('combobox', { name: 'Car for analytics' })).toBeVisible()
})

test('supports browser back and forward', async ({ page, isMobile }) => {
  await page.goto('/garage')
  await expect(page.getByRole('heading', { name: 'Garage', level: 1 })).toBeVisible()

  await navigate(page, isMobile, 'Fuel')
  await expect(page.getByRole('heading', { name: 'Fuel', level: 1 })).toBeVisible()

  await page.goBack()
  await expect(page).toHaveURL('/garage')
  await expect(page.getByRole('heading', { name: 'Garage', level: 1 })).toBeVisible()

  await page.goForward()
  await expect(page).toHaveURL('/fuel')
  await expect(page.getByRole('heading', { name: 'Fuel', level: 1 })).toBeVisible()
})
