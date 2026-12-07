import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const PAGES = [
  { path: '/', ready: (page: Page) => page.getByText('Upcoming maintenance') },
  { path: '/garage', ready: (page: Page) => page.getByRole('link', { name: /Toyota Camry/ }) },
  { path: '/garage/car-1', ready: (page: Page) => page.getByText('Specifications') },
  {
    path: '/maintenance',
    ready: (page: Page) => page.getByRole('table', { name: 'Service history' }),
  },
  { path: '/fuel', ready: (page: Page) => page.getByRole('table', { name: 'Fuel log' }) },
  { path: '/trips', ready: (page: Page) => page.getByRole('table', { name: 'Trips' }) },
  { path: '/settings', ready: (page: Page) => page.getByText('Maintenance reminders') },
  { path: '/auth/login', ready: (page: Page) => page.getByRole('heading', { name: /Welcome/ }) },
]

const SCROLL_ROOTS = 'html, body, #root, .main-layout, .main-layout__content, .auth-layout__content'

const horizontalOverflow = (page: Page) =>
  page.evaluate((selector) => {
    const viewport = document.documentElement.clientWidth
    const roots = [...document.querySelectorAll(selector)]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => `${element.tagName.toLowerCase()}.${element.className}`)
    const header = [...document.querySelectorAll('header.header, header.header *')]
      .filter((element) => element.getBoundingClientRect().right > viewport + 1)
      .map((element) => `${element.tagName.toLowerCase()}.${element.className}`)
    return [...roots, ...header]
  }, SCROLL_ROOTS)

for (const { path, ready } of PAGES) {
  test(`${path} has no horizontal overflow`, async ({ page }) => {
    await page.goto(path)
    await expect(ready(page).first()).toBeVisible()

    expect(await horizontalOverflow(page)).toEqual([])
  })
}

test('login page is shown without the header', async ({ page }) => {
  await page.goto('/auth/login')

  await expect(page.getByRole('heading', { name: /Welcome/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Google/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Telegram/ })).toBeVisible()
  await expect(page.locator('header.header')).toHaveCount(0)
})

test('mobile menu opens, navigates and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the drawer is the mobile navigation')
  await page.goto('/garage')

  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()

  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await menu.getByRole('link', { name: 'Trips' }).click()

  await expect(menu).toBeHidden()
  await expect(page).toHaveURL('/trips')
  await expect(page.getByRole('heading', { name: 'Trips', level: 1 })).toBeVisible()

  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('desktop shows the header navigation without the burger', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout only')
  await page.goto('/garage')

  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
})

test.describe('tablet header', () => {
  test.use({ viewport: { width: 900, height: 800 } })

  test('shows icon-only navigation without the burger', async ({ page }) => {
    await page.goto('/garage')
    const nav = page.getByRole('navigation', { name: 'Main' })

    await expect(nav).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
    const label = await nav.getByText('Fuel').boundingBox()
    expect(label?.width).toBeLessThanOrEqual(1)
    await nav.getByRole('link', { name: 'Fuel' }).click()
    await expect(page.getByRole('heading', { name: 'Fuel', level: 1 })).toBeVisible()
  })
})
