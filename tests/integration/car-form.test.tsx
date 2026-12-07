import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { carsKeys, getCarTitle, useCar, useCars } from '@/features/cars'
import { CarFormModal } from '@/features/garage'
import { CoreButton } from '@shared/components/ui/core-button'
import { renderWithProviders } from '../utils/render.tsx'

const CarsList = () => {
  const { data } = useCars()
  return (
    <ul aria-label="Cars">
      {data?.map((car) => (
        <li key={car.id}>{`${getCarTitle(car)} · ${car.mileage} km`}</li>
      ))}
    </ul>
  )
}

const AddCarHarness = () => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <CoreButton onClick={() => setOpen(true)}>Add car</CoreButton>
      <CarFormModal open={open} onClose={() => setOpen(false)} />
      <CarsList />
    </>
  )
}

const EditCarHarness = ({ carId }: { carId: string }) => {
  const [open, setOpen] = useState(false)
  const { data: car } = useCar(carId)
  return (
    <>
      <CoreButton onClick={() => setOpen(true)} disabled={!car}>
        Edit
      </CoreButton>
      <CarFormModal open={open} onClose={() => setOpen(false)} car={car} />
      <CarsList />
    </>
  )
}

const text = (name: RegExp) => within(screen.getByRole('dialog')).getByRole('textbox', { name })

const number = (name: RegExp) =>
  within(screen.getByRole('dialog')).getByRole('spinbutton', { name })

const choose = async (label: string, option: string) => {
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('combobox', { name: label }))
  await userEvent.click(screen.getByRole('option', { name: option }))
}

describe('car form', () => {
  it('shows validation errors and does not save an invalid car', async () => {
    const { queryClient } = renderWithProviders(<AddCarHarness />)
    await screen.findByText(/Toyota Camry/)
    const before = queryClient.getQueryData<unknown[]>(carsKeys.all)?.length

    await userEvent.click(screen.getByRole('button', { name: 'Add car' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    const dialog = screen.getByRole('dialog', { name: 'Add car' })
    expect(within(dialog).getByText('Brand is required')).toBeInTheDocument()
    expect(within(dialog).getByText('Year is required')).toBeInTheDocument()
    expect(text(/Brand/)).toHaveAttribute('aria-invalid', 'true')

    await userEvent.type(number(/Year/), '1800')
    expect(within(dialog).getByText(/Year must be between 1900/)).toBeInTheDocument()
    expect(queryClient.getQueryData<unknown[]>(carsKeys.all)).toHaveLength(before!)
  })

  it('shows battery fields for an electric car and hides the engine volume', async () => {
    renderWithProviders(<AddCarHarness />)
    await userEvent.click(screen.getByRole('button', { name: 'Add car' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('spinbutton', { name: 'Engine volume' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('spinbutton', { name: 'Battery capacity' })).toBeNull()

    await choose('Powertrain', 'Electric')

    expect(within(dialog).queryByRole('spinbutton', { name: 'Engine volume' })).toBeNull()
    expect(within(dialog).getByRole('spinbutton', { name: 'Battery capacity' })).toBeInTheDocument()
    expect(within(dialog).getByRole('spinbutton', { name: 'Electric range' })).toBeInTheDocument()

    await choose('Powertrain', 'Plug-in hybrid')
    expect(within(dialog).getByRole('spinbutton', { name: 'Engine volume' })).toBeInTheDocument()
    expect(within(dialog).getByRole('spinbutton', { name: 'Battery capacity' })).toBeInTheDocument()
  })

  it('adds a car, refreshes the list, closes the modal and shows a toast', async () => {
    const { queryClient } = renderWithProviders(<AddCarHarness />)
    await screen.findByText(/Toyota Camry/)

    await userEvent.click(screen.getByRole('button', { name: 'Add car' }))
    await userEvent.type(text(/Brand/), 'Skoda')
    await userEvent.type(text(/Model/), 'Octavia')
    await userEvent.type(number(/Year/), '2020')
    await userEvent.type(number(/Mileage/), '120000')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent('Skoda Octavia added to the garage')
    expect(
      await within(screen.getByRole('list', { name: 'Cars' })).findByText(
        'Skoda Octavia 2020 · 120000 km',
      ),
    ).toBeInTheDocument()
    expect(queryClient.getQueryState(carsKeys.all)?.isInvalidated).toBe(false)
  })

  it('prefills the form when editing and saves the changes', async () => {
    renderWithProviders(<EditCarHarness carId="car-1" />)
    const editButton = screen.getByRole('button', { name: 'Edit' })
    await waitFor(() => expect(editButton).toBeEnabled())

    await userEvent.click(editButton)
    const dialog = screen.getByRole('dialog', { name: /Edit Toyota Camry/ })
    expect(text(/Brand/)).toHaveValue('Toyota')
    expect(text(/Model/)).toHaveValue('Camry')
    expect(number(/Mileage/)).toHaveValue(84200)
    expect(within(dialog).getByRole('combobox', { name: 'Powertrain' })).toHaveTextContent(
      'Gasoline',
    )

    await userEvent.clear(number(/Mileage/))
    await userEvent.type(number(/Mileage/), '90000')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent('Changes saved')
    expect(await screen.findByText(/Toyota Camry 2018 · 90000 km/)).toBeInTheDocument()
  })

  it('closes without saving on Cancel', async () => {
    renderWithProviders(<AddCarHarness />)
    await screen.findByText(/Toyota Camry/)
    const count = screen.getAllByRole('listitem').length

    await userEvent.click(screen.getByRole('button', { name: 'Add car' }))
    await userEvent.type(text(/Brand/), 'Draft')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(count)
  })
})
