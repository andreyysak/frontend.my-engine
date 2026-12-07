import type { ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { AlertIcon } from '@shared/components/ui/icons'
import './index.scss'

type Props = {
  title?: ReactNode
  description?: ReactNode
  onRetry?: () => void
  retrying?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export const ErrorState = ({
  title = 'Failed to load data',
  description = 'Check your connection and try again',
  onRetry,
  retrying = false,
  size = 'sm',
  className,
}: Props) => {
  return (
    <div className={cx('error-state', className)} role="alert">
      <EmptyState
        size={size}
        icon={<AlertIcon />}
        title={title}
        description={description}
        action={
          onRetry && (
            <CoreButton variant="secondary" size="sm" loading={retrying} onClick={onRetry}>
              Try again
            </CoreButton>
          )
        }
      />
    </div>
  )
}
