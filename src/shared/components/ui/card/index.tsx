import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type CardPadding = 'none' | 'sm' | 'md' | 'lg'

type Props = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  interactive?: boolean
  padding?: CardPadding
}

export const Card = ({
  title,
  description,
  actions,
  interactive = false,
  padding = 'md',
  className,
  children,
  ...rest
}: Props) => {
  const hasHeader = Boolean(title || description || actions)

  return (
    <section
      className={cx(
        'card',
        `card--padding-${padding}`,
        interactive && 'card--interactive',
        className,
      )}
      {...rest}
    >
      {hasHeader && (
        <header className="card__header">
          <div className="card__heading">
            {title && <h3 className="card__title">{title}</h3>}
            {description && <p className="card__description">{description}</p>}
          </div>
          {actions && <div className="card__actions">{actions}</div>}
        </header>
      )}
      {children !== undefined && children !== null && <div className="card__body">{children}</div>}
    </section>
  )
}
