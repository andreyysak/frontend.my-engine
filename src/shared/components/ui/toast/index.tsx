import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '@shared/utils/cx'
import { IconButton } from '@shared/components/ui/icon-button'
import { AlertIcon, CheckCircleIcon, CloseIcon, InfoIcon } from '@shared/components/ui/icons'
import { ToastContext } from './toast-context'
import type { ToastApi, ToastOptions, ToastType } from './toast-context'
import './index.scss'

const MAX_TOASTS = 4
const DEFAULT_DURATION = 4000

type ToastData = {
  id: number
  type: ToastType
  message: string
  title?: string
  duration: number
}

const ICONS: Record<ToastType, ReactNode> = {
  success: <CheckCircleIcon />,
  error: <AlertIcon />,
  info: <InfoIcon />,
}

type ItemProps = {
  toast: ToastData
  onDismiss: (id: number) => void
}

const ToastItem = ({ toast, onDismiss }: ItemProps) => {
  useEffect(() => {
    if (toast.duration <= 0) return
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, onDismiss])

  return (
    <div
      className={cx('toast', `toast--${toast.type}`)}
      role={toast.type === 'error' ? 'alert' : 'status'}
    >
      <span className="toast__icon" aria-hidden="true">
        {ICONS[toast.type]}
      </span>
      <div className="toast__content">
        {toast.title && <p className="toast__title">{toast.title}</p>}
        <p className="toast__message">{toast.message}</p>
      </div>
      <IconButton
        aria-label="Dismiss notification"
        size="sm"
        icon={<CloseIcon />}
        onClick={() => onDismiss(toast.id)}
      />
    </div>
  )
}

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastData[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback((type: ToastType, message: string, options?: ToastOptions) => {
    counter.current += 1
    const id = counter.current
    const toast: ToastData = {
      id,
      type,
      message,
      title: options?.title,
      duration: options?.duration ?? DEFAULT_DURATION,
    }
    setToasts((current) => [...current, toast].slice(-MAX_TOASTS))
    return id
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (message, options) => show('success', message, options),
      error: (message, options) => show('error', message, options),
      info: (message, options) => show('info', message, options),
      dismiss,
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="toast-region" aria-live="polite">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}
