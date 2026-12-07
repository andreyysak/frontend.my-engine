import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TripsPage } from '@/pages/trips'
import { renderWithProviders } from '../utils/render.tsx'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 9, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

const dialog = () => screen.getByRole('dialog', { name: 'Add trip' })
const text = (name: RegExp) => within(dialog()).getByRole('textbox', { name })
const number = (name: RegExp) => within(dialog()).getByRole('spinbutton', { name })

const kpi = (title: string) => screen.getByText(title).closest('.analytics-kpi') as HTMLElement

const openForm = async () => {
  renderWithProviders(<TripsPage />, { route: '/trips?car=car-1' })
  await screen.findByRole('table', { name: 'Trips' })
  await screen.findByText('Driven this week')
  await userEvent.click(screen.getByRole('button', { name: 'Add trip' }))
  return dialog()
}

describe('trip form', () => {
  it('validates the date, route, distance and duration', async () => {
    const form = await openForm()

    fireEvent.change(within(form).getByLabelText(/Date/), { target: { value: '2026-12-10' } })
    await userEvent.type(number(/Distance/), '0')
    await userEvent.type(number(/Duration, h/), '100')
    await userEvent.type(number(/^min/), '75')
    await userEvent.click(within(form).getByRole('button', { name: 'Save' }))

    expect(within(form).getByText('Date cannot be in the future')).toBeInTheDocument()
    expect(within(form).getByText('Where did the trip start?')).toBeInTheDocument()
    expect(within(form).getByText('Where did the trip end?')).toBeInTheDocument()
    expect(within(form).getByText('Distance must be greater than 0')).toBeInTheDocument()
    expect(within(form).getByText('Hours must be a whole number from 0 to 99')).toBeInTheDocument()
    expect(
      within(form).getByText('Minutes must be a whole number from 0 to 59'),
    ).toBeInTheDocument()
  })

  it('saves a trip, shows it in the log and counts it in the totals', async () => {
    await openForm()
    expect(within(kpi('Driven this week')).getByText('0')).toBeInTheDocument()
    expect(within(kpi('Trips this month')).getByText('0')).toBeInTheDocument()

    await userEvent.type(text(/From/), 'Kyiv')
    await userEvent.type(text(/^To/), 'Zhytomyr')
    await userEvent.type(number(/Distance/), '140')
    await userEvent.type(number(/Duration, h/), '1')
    await userEvent.type(number(/^min/), '50')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent(/saved|added/i)

    const table = screen.getByRole('table', { name: 'Trips' })
    const row = await within(table).findByRole('row', { name: /Dec 9, 2026/ })
    expect(row).toHaveTextContent('Kyiv')
    expect(row).toHaveTextContent('Zhytomyr')
    expect(row).toHaveTextContent('140 km')
    expect(row).toHaveTextContent('1 h 50 min')

    await waitFor(() =>
      expect(within(kpi('Driven this week')).getByText('140')).toBeInTheDocument(),
    )
    expect(within(kpi('Driven this month')).getByText('140')).toBeInTheDocument()
    expect(within(kpi('Trips this month')).getByText('1')).toBeInTheDocument()
  })
})
