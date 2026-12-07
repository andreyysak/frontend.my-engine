import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { cars } from '@/mocks'
import { useAnalyticsStore } from '@/features/analytics'
import { AnalyticsPage } from '@/pages/analytics'
import { addCar } from '@shared/api'
import { renderWithProviders } from '../utils/render.tsx'

beforeEach(() => {
  useAnalyticsStore.setState({ carId: 'all' })
})

const kpiValue = (title: string) => {
  const card = screen.getByText(title).closest('.analytics-kpi') as HTMLElement
  const text = card.querySelector('.analytics-kpi__value')?.textContent ?? ''
  return text.replace(/\s/g, ' ')
}

const card = (title: string) =>
  screen.getByRole('heading', { name: title }).closest('.card') as HTMLElement

const donutTotal = async () => {
  const donut = await screen.findByLabelText(/Expenses by category, total/)
  const label = donut.getAttribute('aria-label') ?? ''
  return Number(label.replace(/\D/g, ''))
}

const chooseCar = async (name: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: 'Car for analytics' }))
  await userEvent.click(screen.getByRole('option', { name }))
}

const renderPage = async () => {
  renderWithProviders(<AnalyticsPage />)
  expect(screen.getByLabelText('Loading statistics')).toBeInTheDocument()
  await screen.findByText('Expenses this month')
  await screen.findByText('Upcoming maintenance')
}

describe('analytics page', () => {
  it('renders KPIs, maintenance, charts and events for all cars', async () => {
    await renderPage()

    expect(kpiValue('Expenses this month')).toContain('12 480')
    expect(
      await within(card('Upcoming maintenance')).findAllByText(/Toyota Camry|Tesla Model 3/),
    ).not.toHaveLength(0)
    expect(await screen.findByRole('list', { name: 'Expenses by month' })).toBeInTheDocument()
    expect(await donutTotal()).toBeGreaterThan(0)
    expect(await within(card('Recent events')).findAllByRole('listitem')).toHaveLength(10)
  })

  it('recalculates every block for the selected car', async () => {
    await renderPage()
    const allTotal = await donutTotal()

    await chooseCar('Toyota Camry 2018')
    await waitFor(() => expect(kpiValue('Expenses this month')).toContain('8 200'))
    const camryTotal = await waitFor(async () => {
      const total = await donutTotal()
      expect(total).not.toBe(allTotal)
      return total
    })
    await waitFor(() =>
      expect(within(card('Recent events')).queryByText('Charging')).not.toBeInTheDocument(),
    )
    expect(within(card('Upcoming maintenance')).queryByText(/Tesla Model 3/)).toBeNull()

    await chooseCar('Tesla Model 3 2021')
    await waitFor(() => expect(kpiValue('Expenses this month')).toContain('4 280'))
    const teslaTotal = await waitFor(async () => {
      const total = await donutTotal()
      expect(total).not.toBe(camryTotal)
      return total
    })
    expect(camryTotal + teslaTotal).toBe(allTotal)
    await waitFor(() =>
      expect(within(card('Recent events')).queryByText('Refuel')).not.toBeInTheDocument(),
    )
    expect(within(card('Recent events')).getAllByText('Charging').length).toBeGreaterThan(0)
  })

  it('shows empty states for a car without any records', async () => {
    const base = cars[0]
    await addCar({ ...base, brand: 'Skoda', model: 'Fabia', year: 2015, mileage: 150000 })

    await renderPage()
    await chooseCar('Skoda Fabia 2015')

    expect(await screen.findByText('No upcoming maintenance')).toBeInTheDocument()
    expect(await screen.findAllByText('No expenses yet')).toHaveLength(2)
    expect(await screen.findByText('No events yet')).toBeInTheDocument()
    expect(screen.queryByText('Expenses this month')).not.toBeInTheDocument()
  })
})
