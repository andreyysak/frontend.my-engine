import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '@shared/components/ui/confirm-dialog'
import { CoreButton } from '@shared/components/ui/core-button'
import { Modal } from '@shared/components/ui/modal'
import { ToastProvider } from '@shared/components/ui/toast'
import { useToast } from '@shared/components/ui/toast/toast-context.ts'

const ModalHarness = ({ onClose = () => {} }: { onClose?: () => void }) => {
  const [open, setOpen] = useState(false)
  const close = () => {
    onClose()
    setOpen(false)
  }

  return (
    <>
      <CoreButton onClick={() => setOpen(true)}>Open</CoreButton>
      <Modal
        open={open}
        onClose={close}
        title="Add trip"
        description="Where did you go?"
        footer={<CoreButton onClick={close}>Save</CoreButton>}
      >
        <input aria-label="From" data-autofocus />
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('renders nothing while closed', () => {
    render(<Modal open={false} onClose={vi.fn()} title="Hidden" />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens an accessible dialog in a portal', async () => {
    const { container } = render(<ModalHarness />)

    await userEvent.click(screen.getByRole('button', { name: 'Open' }))

    const dialog = screen.getByRole('dialog', { name: 'Add trip' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Where did you go?')
    expect(container).not.toContainElement(dialog)
  })

  it('focuses the autofocus field and returns focus to the trigger', async () => {
    render(<ModalHarness />)
    const trigger = screen.getByRole('button', { name: 'Open' })

    await userEvent.click(trigger)
    expect(screen.getByRole('textbox', { name: 'From' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('traps focus inside the dialog', async () => {
    render(<ModalHarness />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))

    const dialog = screen.getByRole('dialog')
    const field = within(dialog).getByRole('textbox')
    const close = within(dialog).getByRole('button', { name: 'Close' })
    const save = within(dialog).getByRole('button', { name: 'Save' })

    await userEvent.tab()
    expect(save).toHaveFocus()
    await userEvent.tab()
    expect(close).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(save).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(field).toHaveFocus()
  })

  it('closes with the close button and on an overlay click', async () => {
    const onClose = vi.fn()
    render(<ModalHarness onClose={onClose} />)

    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(screen.getByRole('textbox'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.mouseDown(document.querySelector('.modal')!)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('keeps the dialog open on an overlay click when closeOnOverlay is off', () => {
    const onClose = vi.fn()
    render(<Modal open onClose={onClose} title="Saving" closeOnOverlay={false} />)

    fireEvent.mouseDown(document.querySelector('.modal')!)
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('ConfirmDialog', () => {
  const setup = (loading = false) => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    render(
      <ConfirmDialog
        open
        title="Delete Toyota Camry?"
        description="This cannot be undone."
        confirmLabel="Delete"
        loading={loading}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )
    return { onConfirm, onCancel }
  }

  it('focuses Cancel first and calls the matching callbacks', async () => {
    const { onConfirm, onCancel } = setup()

    expect(screen.getByRole('dialog', { name: 'Delete Toyota Camry?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await userEvent.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('cannot be dismissed while loading', async () => {
    const { onConfirm, onCancel } = setup(true)

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    fireEvent.mouseDown(document.querySelector('.modal')!)
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onCancel).not.toHaveBeenCalled()
    expect(onConfirm).not.toHaveBeenCalled()
  })
})

const ToastTrigger = ({ duration }: { duration?: number }) => {
  const toast = useToast()
  return (
    <>
      <CoreButton onClick={() => toast.success('Car added', { title: 'Done', duration })}>
        Success
      </CoreButton>
      <CoreButton onClick={() => toast.error('Could not save')}>Error</CoreButton>
    </>
  )
}

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('announces messages in a polite live region', async () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Success' }))
    await userEvent.click(screen.getByRole('button', { name: 'Error' }))

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Done')
    expect(status).toHaveTextContent('Car added')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save')
    expect(status.parentElement).toHaveAttribute('aria-live', 'polite')
  })

  it('closes automatically after the duration', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Success' }))
    expect(screen.getByRole('status')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(3999))
    expect(screen.getByRole('status')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('stays until dismissed with a zero duration', async () => {
    render(
      <ToastProvider>
        <ToastTrigger duration={0} />
      </ToastProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Success' }))
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps at most four toasts', async () => {
    render(
      <ToastProvider>
        <ToastTrigger duration={0} />
      </ToastProvider>,
    )

    for (let index = 0; index < 6; index += 1) {
      await userEvent.click(screen.getByRole('button', { name: 'Success' }))
    }

    expect(screen.getAllByRole('status')).toHaveLength(4)
  })

  it('throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<ToastTrigger />)).toThrow('useToast must be used within ToastProvider')
  })
})
