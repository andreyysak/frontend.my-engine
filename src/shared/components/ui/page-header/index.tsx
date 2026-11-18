import type { ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}

export const PageHeader = ({ title, description, actions, className }: Props) => {
  return (
    <header className={cx('page-header', className)}>
      <div className="page-header__text">
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}
