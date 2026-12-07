import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '@shared/components/ui/checkbox'
import { CoreInput } from '@shared/components/ui/core-input'
import { FormField } from '@shared/components/ui/form-field'
import { Select } from '@shared/components/ui/select'
import type { SelectOption } from '@shared/components/ui/select'
import { Switch } from '@shared/components/ui/switch'

describe('CoreInput', () => {
  it('renders the icon, suffix and passes native props to the input', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <CoreInput
        aria-label="Mileage"
        icon={<svg />}
        suffix="km"
        placeholder="0"
        className="wrapper"
        onChange={onChange}
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Mileage' })
    expect(input).toHaveAttribute('placeholder', '0')
    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByText('km')).toHaveClass('core-input__suffix')
    expect(container.querySelector('.core-input__icon')).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstChild).toHaveClass('core-input', 'core-input--md', 'wrapper')

    await userEvent.type(input, '42')
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('links the hint with aria-describedby', () => {
    render(<CoreInput aria-label="VIN" hint="17 characters" />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveAccessibleDescription('17 characters')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('shows only the red state for a boolean error', () => {
    const { container } = render(<CoreInput aria-label="VIN" error hint="17 characters" />)

    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
    expect(container.firstChild).toHaveClass('core-input--error')
    expect(screen.getByText('17 characters')).not.toHaveAttribute('role')
  })

  it('replaces the hint with an error message', () => {
    render(<CoreInput aria-label="VIN" error="VIN is too short" hint="17 characters" />)

    expect(screen.getByRole('alert')).toHaveTextContent('VIN is too short')
    expect(screen.queryByText('17 characters')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('VIN is too short')
  })

  it('generates unique ids and keeps an external describedby', () => {
    render(
      <>
        <p id="extra">Extra</p>
        <CoreInput aria-label="First" aria-describedby="extra" hint="Hint" />
        <CoreInput aria-label="Second" />
      </>,
    )

    const first = screen.getByRole('textbox', { name: 'First' })
    const second = screen.getByRole('textbox', { name: 'Second' })
    expect(first.id).not.toBe(second.id)
    expect(first).toHaveAccessibleDescription('Extra Hint')
  })
})

const OPTIONS: SelectOption[] = [
  { value: 'uah', label: 'Hryvnia' },
  { value: 'usd', label: 'Dollar', disabled: true },
  { value: 'eur', label: 'Euro' },
]

const ControlledSelect = ({ onChange }: { onChange: (value: string) => void }) => {
  const [value, setValue] = useState('')
  return (
    <Select
      aria-label="Currency"
      options={OPTIONS}
      value={value}
      placeholder="Choose"
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

describe('Select', () => {
  it('opens on click and selects an option', async () => {
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    const trigger = screen.getByRole('combobox', { name: 'Currency' })
    expect(trigger).toHaveTextContent('Choose')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(screen.getByRole('option', { name: 'Euro' }))

    expect(onChange).toHaveBeenCalledWith('eur')
    expect(trigger).toHaveTextContent('Euro')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ignores disabled options', async () => {
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    await userEvent.click(screen.getByRole('combobox'))
    const disabled = screen.getByRole('option', { name: 'Dollar' })
    expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(disabled)

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('works with the keyboard and skips disabled options', async () => {
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-0$/))

    await userEvent.keyboard('{ArrowDown}')
    expect(trigger).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-2$/))

    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith('eur')
  })

  it('closes on Escape and on an outside click', async () => {
    render(
      <>
        <ControlledSelect onChange={vi.fn()} />
        <p>Outside</p>
      </>,
    )

    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByText('Outside'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('does not open when disabled', async () => {
    render(<Select aria-label="Car" options={OPTIONS} value="uah" onChange={vi.fn()} disabled />)

    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})

describe('Checkbox and Switch', () => {
  it('toggles a checkbox by its label', async () => {
    const onChange = vi.fn()
    render(<Checkbox label="Full tank" onChange={onChange} />)

    const checkbox = screen.getByRole('checkbox', { name: 'Full tank' })
    await userEvent.click(screen.getByText('Full tank'))

    expect(checkbox).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('does not toggle a disabled checkbox', async () => {
    render(<Checkbox label="Full tank" disabled />)

    const checkbox = screen.getByRole('checkbox')
    await userEvent.click(checkbox)

    expect(checkbox).not.toBeChecked()
    expect(checkbox).toBeDisabled()
  })

  it('supports the indeterminate and error states', () => {
    render(<Checkbox label="All" indeterminate error />)

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement
    expect(checkbox.indeterminate).toBe(true)
    expect(checkbox).toHaveAttribute('aria-invalid', 'true')
  })

  it('exposes the switch role and its checked state', async () => {
    render(<Switch label="Reminders" description="Show overdue banners" />)

    const toggle = screen.getByRole('switch', { name: /Reminders/ })
    expect(toggle).not.toBeChecked()

    await userEvent.click(toggle)
    expect(toggle).toBeChecked()

    toggle.focus()
    await userEvent.keyboard(' ')
    expect(toggle).not.toBeChecked()
  })

  it('does not toggle a disabled switch', async () => {
    render(<Switch label="Reminders" disabled />)

    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).not.toBeChecked()
  })
})

describe('FormField', () => {
  it('labels the control and links the hint', () => {
    render(
      <FormField label="Brand" hint="As in the registration" required>
        {(control) => <CoreInput {...control} />}
      </FormField>,
    )

    const input = screen.getByRole('textbox', { name: /Brand/ })
    expect(input).toHaveAccessibleDescription('As in the registration')
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows the error instead of the hint and marks the control invalid', () => {
    render(
      <FormField label="Brand" hint="As in the registration" error="Brand is required">
        {(control) => <CoreInput {...control} />}
      </FormField>,
    )

    const input = screen.getByRole('textbox', { name: 'Brand' })
    expect(screen.getByRole('alert')).toHaveTextContent('Brand is required')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Brand is required')
    expect(screen.queryByText('As in the registration')).not.toBeInTheDocument()
  })

  it('labels a Select trigger', () => {
    render(
      <FormField label="Car">
        {(control) => (
          <Select
            id={control.id}
            options={OPTIONS}
            value="uah"
            onChange={vi.fn()}
            error={control.error}
          />
        )}
      </FormField>,
    )

    expect(screen.getByRole('combobox', { name: 'Car' })).toHaveTextContent('Hryvnia')
  })

  it('accepts plain children with htmlFor', () => {
    render(
      <FormField label="Note" htmlFor="note">
        <textarea id="note" />
      </FormField>,
    )

    expect(screen.getByRole('textbox', { name: 'Note' })).toBeInTheDocument()
  })
})
