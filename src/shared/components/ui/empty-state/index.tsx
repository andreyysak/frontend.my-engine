import type { ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  size?: 'sm' | 'md'
  className?: string
}

export const EmptyState = ({ icon, title, description, action, size = 'md', className }: Props) => {
  return (
    <div className={cx('empty-state', `empty-state--${size}`, className)}>
      {icon && (
        <div className="empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__description">{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  )
}
