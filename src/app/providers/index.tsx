import type { ReactNode } from 'react'
import { QueryProvider } from '@/app/providers/query-provider.tsx'
import { ToastProvider } from '@shared/components/ui/toast'

export const AppProviders = ({ children }: { children: ReactNode }) => {
  return (
    <QueryProvider>
      <ToastProvider>{children}</ToastProvider>
    </QueryProvider>
  )
}
