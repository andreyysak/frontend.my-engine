import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MaintenancePage } from '@/pages/maintenance'
import { renderWithProviders } from '../utils/render.tsx'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 7, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

const dialog = () => screen.getByRole('dialog', { name: 'Add service record' })
const number = (name: RegExp) => within(dialog()).getByRole('spinbutton', { name })

const reminderRow = (title: string) =>
  screen
    .getAllByText(title)
    .map((node) => node.closest('.reminder-row'))
    .find(Boolean) as HTMLElement

const openForm = async () => {
  renderWithProviders(<MaintenancePage />, { route: '/maintenance?car=car-1' })
  await screen.findByRole('table', { name: 'Service history' })
  await screen.findAllByText('Brake pads')
  await userEvent.click(screen.getByRole('button', { name: 'Add record' }))
  return dialog()
}

const chooseType = async (label: string) => {
  await userEvent.click(within(dialog()).getByRole('combobox', { name: /What was done/ }))
  await userEvent.click(screen.getByRole('option', { name: label }))
}

describe('maintenance form', () => {
  it('validates required fields, the date and the odometer', async () => {
    const form = await openForm()

    await userEvent.clear(number(/Odometer/))
    await userEvent.type(number(/Odometer/), '70000')
    fireEvent.change(within(form).getByLabelText(/Date/), { target: { value: '2026-12-10' } })
    await userEvent.type(number(/Cost/), '-5')
    await userEvent.click(within(form).getByRole('button', { name: 'Save' }))

    expect(within(form).getByText('Choose what was done')).toBeInTheDocument()
    expect(within(form).getByText('Date cannot be in the future')).toBeInTheDocument()
    expect(within(form).getByText('Cost must be 0 or more')).toBeInTheDocument()
    expect(
      within(form).getByText(/Odometer cannot be less than the previous record \(76 500 km\)/),
    ).toBeInTheDocument()
  })

  it('shows the current interval and previews the next service', async () => {
    const form = await openForm()
    await chooseType('Oil change')

    expect(number(/^Every/)).toHaveAttribute('placeholder', '10000')
    expect(number(/Or every/)).toHaveAttribute('placeholder', '12')
    expect(
      within(form).getByText(/Next service at 94 200 km or by Dec 7, 2027/),
    ).toBeInTheDocument()

    await userEvent.type(number(/^Every/), '8000')
    await userEvent.type(number(/Or every/), '6')
    expect(
      within(form).getByText(/Next service at 92 200 km or by Jun 7, 2027/),
    ).toBeInTheDocument()
  })

  it('saves a record, adds it to the history and recalculates the status', async () => {
    await openForm()
    expect(within(reminderRow('Brake pads')).getByText('Overdue')).toBeInTheDocument()

    await chooseType('Brake pads')
    await userEvent.type(number(/Cost/), '3500')
    await userEvent.type(
      within(dialog()).getByRole('textbox', { name: 'Note' }),
      'Front pads and discs',
    )
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent(/saved/i)

    const history = screen.getByRole('table', { name: 'Service history' })
    const row = await within(history).findByRole('row', { name: /Dec 7, 2026/ })
    expect(row).toHaveTextContent('Brake pads')
    expect(row).toHaveTextContent('84 200 km')
    expect(row).toHaveTextContent('3 500 ₴')

    await waitFor(() =>
      expect(within(reminderRow('Brake pads')).getByText('OK')).toBeInTheDocument(),
    )
  })
})
