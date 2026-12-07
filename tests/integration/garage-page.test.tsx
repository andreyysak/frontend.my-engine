import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CarDetailsPage } from '@/pages/car-details'
import { GaragePage } from '@/pages/garage'
import { renderWithProviders } from '../utils/render.tsx'

const renderGarage = (route = '/garage') =>
  renderWithProviders(<GaragePage />, {
    route,
    path: '/garage',
    routes: [{ path: '/garage/:carId', element: <CarDetailsPage /> }],
  })

const location = () => screen.getByTestId('location').textContent

describe('garage page', () => {
  it('shows a skeleton and then the car cards', async () => {
    renderGarage()

    expect(screen.getByRole('list', { name: 'Loading cars' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Toyota Camry 2018/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Tesla Model 3 2021/ })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Loading cars' })).not.toBeInTheDocument()
  })

  it('filters by search and keeps the query in the URL', async () => {
    renderGarage()
    await screen.findByRole('link', { name: /Toyota Camry/ })

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search cars' }), 'tesla')

    await waitFor(() =>
      expect(screen.queryByRole('link', { name: /Toyota Camry/ })).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('link', { name: /Tesla Model 3/ })).toBeInTheDocument()
    expect(location()).toContain('q=tesla')
  })

  it('shows an empty state for filters without results and resets them', async () => {
    renderGarage('/garage?type=motorcycle')

    expect(await screen.findByText('Nothing found')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Motorcycle' })).toBeChecked()

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))

    expect(await screen.findByRole('link', { name: /Toyota Camry/ })).toBeInTheDocument()
    expect(location()).toBe('/garage')
  })

  it('filters by type', async () => {
    renderGarage()
    await screen.findByRole('link', { name: /Toyota Camry/ })

    await userEvent.click(screen.getByRole('radio', { name: 'Motorcycle' }))
    expect(await screen.findByText('Nothing found')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Car' }))
    expect(await screen.findAllByRole('link', { name: /20\d\d/ })).toHaveLength(2)
  })

  it('opens the add form', async () => {
    renderGarage()
    await screen.findByRole('link', { name: /Toyota Camry/ })

    await userEvent.click(screen.getByRole('button', { name: 'Add car' }))

    expect(screen.getByRole('dialog', { name: 'Add car' })).toBeInTheDocument()
  })

  it('opens a car page from its card', async () => {
    renderGarage()

    await userEvent.click(await screen.findByRole('link', { name: /Tesla Model 3/ }))

    expect(location()).toBe('/garage/car-2')
    expect(await screen.findByRole('heading', { name: 'Tesla Model 3 2021' })).toBeInTheDocument()
  })

  it('deletes a car after confirmation and returns to the updated list', async () => {
    renderGarage('/garage/car-2')
    await screen.findByRole('heading', { name: 'Tesla Model 3 2021' })

    await userEvent.click(screen.getByRole('button', { name: 'Car actions' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    const confirm = screen.getByRole('dialog', { name: 'Delete Tesla Model 3 2021?' })
    await userEvent.click(within(confirm).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(location()).toBe('/garage'))
    expect(await screen.findByRole('status')).toHaveTextContent('Tesla Model 3 2021 deleted')
    expect(await screen.findByRole('link', { name: /Toyota Camry/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Tesla Model 3/ })).not.toBeInTheDocument()
  })
})
