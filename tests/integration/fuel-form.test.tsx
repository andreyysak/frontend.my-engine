import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FuelPage } from '@/pages/fuel'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { renderWithProviders } from '../utils/render.tsx'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 7, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

const dialog = () => screen.getByRole('dialog', { name: 'Add refuel' })
const number = (name: string | RegExp) => within(dialog()).getByRole('spinbutton', { name })

const openForm = async () => {
  renderWithProviders(<FuelPage />, { route: '/fuel?car=car-1' })
  await screen.findByText('Nov 14, 2026')
  await userEvent.click(screen.getByRole('button', { name: 'Add refuel' }))
  return dialog()
}

const monthCost = () =>
  screen.getByText('Spent on fuel this month').closest('.analytics-kpi') as HTMLElement

describe('fuel form', () => {
  it('prefills the car, date and odometer', async () => {
    const form = await openForm()

    expect(within(form).getByRole('combobox', { name: /Car/ })).toHaveTextContent('Toyota Camry')
    expect(within(form).getByLabelText(/Date/)).toHaveValue('2026-12-07')
    expect(number(/Odometer/)).toHaveValue(84200)
    expect(within(form).getByRole('checkbox', { name: /Full tank/ })).toBeChecked()
  })

  it('shows the selected currency in the money fields', async () => {
    useSettingsStore.setState({ currency: 'USD' })
    const form = await openForm()

    expect(within(form).getByText('$/L')).toBeInTheDocument()
    expect(within(form).getByText('$')).toBeInTheDocument()
    expect(within(form).queryByText(/₴/)).not.toBeInTheDocument()
  })

  it('recalculates the total from liters and price, and the price from the total', async () => {
    await openForm()

    await userEvent.type(number(/Liters/), '40')
    await userEvent.type(number(/Price per liter/), '54.9')
    expect(number(/Total/)).toHaveValue(2196)

    await userEvent.clear(number(/Total/))
    await userEvent.type(number(/Total/), '2000')
    expect(number(/Price per liter/)).toHaveValue(50)
  })

  it('validates amounts, date and odometer', async () => {
    const form = await openForm()

    await userEvent.type(number(/Liters/), '0')
    await userEvent.clear(number(/Odometer/))
    await userEvent.type(number(/Odometer/), '84000')
    fireEvent.change(within(form).getByLabelText(/Date/), { target: { value: '2026-12-08' } })
    await userEvent.click(within(form).getByRole('button', { name: 'Save' }))

    expect(within(form).getByText('Liters must be greater than 0')).toBeInTheDocument()
    expect(within(form).getByText('Price is required')).toBeInTheDocument()
    expect(within(form).getByText('Date cannot be in the future')).toBeInTheDocument()
    expect(
      within(form).getByText('Odometer cannot be less than the previous record (84 190 km)'),
    ).toBeInTheDocument()
    expect(dialog()).toBeInTheDocument()
  })

  it('saves a refuel and updates the log and stats without a reload', async () => {
    await openForm()
    expect(within(monthCost()).getByText('0')).toBeInTheDocument()

    await userEvent.type(number(/Liters/), '40')
    await userEvent.type(number(/Price per liter/), '50')
    await userEvent.type(within(dialog()).getByRole('textbox', { name: 'Station' }), 'OKKO')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Refuel saved for Toyota Camry 2018',
    )

    const table = screen.getByRole('table', { name: 'Fuel log' })
    const row = await within(table).findByRole('row', { name: /Dec 7, 2026/ })
    expect(row).toHaveTextContent('40 L')
    expect(row).toHaveTextContent('Full')
    expect(row).toHaveTextContent('2 000 ₴')
    expect(row).toHaveTextContent('OKKO')
    expect(within(monthCost()).getByText('2 000')).toBeInTheDocument()
  })

  it('saves a partial refuel without the Full badge', async () => {
    await openForm()

    await userEvent.type(number(/Liters/), '15')
    await userEvent.type(number(/Price per liter/), '50')
    await userEvent.click(within(dialog()).getByRole('checkbox', { name: /Full tank/ }))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const table = screen.getByRole('table', { name: 'Fuel log' })
    const row = await within(table).findByRole('row', { name: /Dec 7, 2026.*15 L/ })
    expect(row).not.toHaveTextContent('Full')
  })
})
