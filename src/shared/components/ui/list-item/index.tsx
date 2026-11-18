import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { PaletteColor } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { ChevronRightIcon } from '@shared/components/ui/icons'
import './index.scss'

type Props = {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  iconColor?: PaletteColor
  value?: ReactNode
  trailing?: ReactNode
  chevron?: boolean
  to?: string
  onClick?: () => void
  disabled?: boolean
  className?: string
}

export const ListItem = ({
  title,
  description,
  icon,
  iconColor = 'blue',
  value,
  trailing,
  chevron,
  to,
  onClick,
  disabled = false,
  className,
}: Props) => {
  const interactive = Boolean(to || onClick)
  const showChevron = chevron ?? interactive

  const content = (
    <>
      {icon && (
        <span className={cx('list-item__icon', `list-item__icon--${iconColor}`)} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="list-item__text">
        <span className="list-item__title">{title}</span>
        {description && <span className="list-item__description">{description}</span>}
      </span>
      {value && <span className="list-item__value">{value}</span>}
      {trailing && <span className="list-item__trailing">{trailing}</span>}
      {showChevron && (
        <span className="list-item__chevron" aria-hidden="true">
          <ChevronRightIcon />
        </span>
      )}
    </>
  )

  const classes = cx(
    'list-item',
    interactive && 'list-item--interactive',
    disabled && 'list-item--disabled',
    className,
  )

  if (to && !disabled) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button type="button" className={classes} disabled={disabled} onClick={onClick}>
        {content}
      </button>
    )
  }

  return <div className={classes}>{content}</div>
}

type GroupProps = {
  title?: ReactNode
  children: ReactNode
  className?: string
}

export const ListGroup = ({ title, children, className }: GroupProps) => {
  return (
    <div className={cx('list-group', className)}>
      {title && <h3 className="list-group__title">{title}</h3>}
      <div className="list-group__items">{children}</div>
    </div>
  )
}
