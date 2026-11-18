import { createContext, useContext } from 'react'

export type ToastType = 'success' | 'error' | 'info'

export type ToastOptions = {
  title?: string
  duration?: number
}

export type ToastApi = {
  show: (type: ToastType, message: string, options?: ToastOptions) => number
  success: (message: string, options?: ToastOptions) => number
  error: (message: string, options?: ToastOptions) => number
  info: (message: string, options?: ToastOptions) => number
  dismiss: (id: number) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
