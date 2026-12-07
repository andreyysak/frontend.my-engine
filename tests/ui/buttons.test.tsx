import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CoreButton } from '@shared/components/ui/core-button'
import { IconButton } from '@shared/components/ui/icon-button'

const Icon = () => <svg data-testid="icon" />

describe('CoreButton', () => {
  it('renders the label with default variant, size and type', () => {
    render(<CoreButton>Save</CoreButton>)

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveClass('core-button', 'core-button--primary', 'core-button--md')
    expect(button).toHaveAttribute('type', 'button')
    expect(button).not.toHaveClass('core-button--icon-only')
  })

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)(
    'applies the %s variant',
    (variant) => {
      render(<CoreButton variant={variant}>Go</CoreButton>)

      expect(screen.getByRole('button')).toHaveClass(`core-button--${variant}`)
    },
  )

  it.each(['sm', 'md', 'lg'] as const)('applies the %s size', (size) => {
    render(<CoreButton size={size}>Go</CoreButton>)

    expect(screen.getByRole('button')).toHaveClass(`core-button--${size}`)
  })

  it('renders a square icon-only button without children', () => {
    render(<CoreButton icon={<Icon />} aria-label="Add" />)

    const button = screen.getByRole('button', { name: 'Add' })
    expect(button).toHaveClass('core-button--icon-only')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('shows a spinner and blocks clicks while loading', async () => {
    const onClick = vi.fn()
    const { container } = render(
      <CoreButton loading onClick={onClick}>
        Save
      </CoreButton>,
    )

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelector('.core-button__spinner')).toBeInTheDocument()

    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('calls onClick when enabled and not when disabled', async () => {
    const onClick = vi.fn()
    const { rerender } = render(<CoreButton onClick={onClick}>Save</CoreButton>)

    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <CoreButton onClick={onClick} disabled>
        Save
      </CoreButton>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy')
  })

  it('supports full width, submit type and native props', () => {
    render(
      <CoreButton fullWidth type="submit" form="car-form" className="extra" data-testid="btn">
        Save
      </CoreButton>,
    )

    const button = screen.getByTestId('btn')
    expect(button).toHaveClass('core-button--full', 'extra')
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toHaveAttribute('form', 'car-form')
  })
})

describe('IconButton', () => {
  it('is named by aria-label and hides the icon from assistive tech', () => {
    const { container } = render(<IconButton aria-label="Close" icon={<Icon />} />)

    const button = screen.getByRole('button', { name: 'Close' })
    expect(button).toHaveClass('icon-button', 'icon-button--ghost', 'icon-button--md')
    expect(button).toHaveAttribute('type', 'button')
    expect(container.querySelector('.icon-button__icon')).toHaveAttribute('aria-hidden', 'true')
  })

  it('applies variant and size', () => {
    render(<IconButton aria-label="Delete" icon={<Icon />} variant="danger" size="sm" />)

    expect(screen.getByRole('button')).toHaveClass('icon-button--danger', 'icon-button--sm')
  })

  it('blocks clicks while loading or disabled', async () => {
    const onClick = vi.fn()
    const { rerender } = render(
      <IconButton aria-label="Refresh" icon={<Icon />} loading onClick={onClick} />,
    )

    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(screen.getByRole('button'))

    rerender(<IconButton aria-label="Refresh" icon={<Icon />} disabled onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('handles keyboard activation', async () => {
    const onClick = vi.fn()
    render(<IconButton aria-label="Menu" icon={<Icon />} onClick={onClick} />)

    await userEvent.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})
