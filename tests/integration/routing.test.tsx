import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/router/router.tsx'
import { ToastProvider } from '@shared/components/ui/toast'
import { createTestQueryClient } from '../utils/render.tsx'

const renderApp = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return router
}

const mainNav = () => screen.getByRole('navigation', { name: 'Main' })

describe('routing', () => {
  it.each([
    ['/garage', 'Garage'],
    ['/maintenance', 'Maintenance'],
    ['/fuel', 'Fuel'],
    ['/trips', 'Trips'],
    ['/settings', 'Settings'],
    ['/garage/car-1', 'Toyota Camry 2018'],
  ])('%s renders its page', async (path, heading) => {
    renderApp(path)

    expect(await screen.findByRole('heading', { name: heading, level: 1 })).toBeInTheDocument()
  })

  it('/ renders the analytics dashboard', async () => {
    renderApp('/')

    expect(await screen.findByRole('combobox', { name: 'Car for analytics' })).toBeInTheDocument()
    expect(await screen.findByText('Upcoming maintenance')).toBeInTheDocument()
  })

  it('/settings renders the settings list', async () => {
    renderApp('/settings')

    expect(await screen.findByText('Maintenance reminders')).toBeInTheDocument()
  })

  it('/auth/login renders the login page without the header', async () => {
    renderApp('/auth/login')

    expect(
      await screen.findByRole('heading', { name: /Welcome to My\s?Engine/ }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
  })

  it('shows 404 for an unknown route inside the layout', async () => {
    renderApp('/does-not-exist')

    expect(await screen.findByText('Page not found')).toBeInTheDocument()
    expect(screen.getByText(/does-not-exist/)).toBeInTheDocument()
    expect(mainNav()).toBeInTheDocument()
  })

  it('highlights the active header link and navigates', async () => {
    const router = renderApp('/fuel')
    await screen.findByRole('heading', { name: 'Fuel', level: 1 })

    const fuel = within(mainNav()).getByRole('link', { name: 'Fuel' })
    expect(fuel).toHaveAttribute('aria-current', 'page')
    expect(fuel).toHaveClass('active')

    await userEvent.click(within(mainNav()).getByRole('link', { name: 'Garage' }))

    expect(await screen.findByRole('heading', { name: 'Garage', level: 1 })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/garage')
    expect(within(mainNav()).getByRole('link', { name: 'Garage' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(mainNav()).getByRole('link', { name: 'Fuel' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('links every section from the header', async () => {
    renderApp('/')
    await screen.findByText('Upcoming maintenance')

    const links = within(mainNav())
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(links).toEqual(['/fuel', '/trips', '/maintenance', '/garage'])
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings')
    expect(screen.getByRole('link', { name: /My Engine/ })).toHaveAttribute('href', '/')
  })

  it('opens the mobile menu, navigates and closes it', async () => {
    const router = renderApp('/garage')
    await screen.findByRole('heading', { name: 'Garage', level: 1 })

    const burger = screen.getByRole('button', { name: 'Open menu' })
    await userEvent.click(burger)
    expect(burger).toHaveAttribute('aria-expanded', 'true')

    const drawer = screen.getByRole('dialog', { name: 'Menu' })
    await userEvent.click(within(drawer).getByRole('link', { name: 'Settings' }))

    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull())
    expect(router.state.location.pathname).toBe('/settings')
    expect(await screen.findByText('Maintenance reminders')).toBeInTheDocument()
  })

  it('closes the mobile menu with Escape', async () => {
    renderApp('/garage')
    await userEvent.click(await screen.findByRole('button', { name: 'Open menu' }))

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
  })
})
