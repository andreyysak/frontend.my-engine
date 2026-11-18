import type { ComponentPropsWithoutRef } from 'react'
import type { StatusVariant } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = ComponentPropsWithoutRef<'span'> & {
  variant?: StatusVariant
  size?: 'sm' | 'md'
  dot?: boolean
}

export const Badge = ({
  variant = 'neutral',
  size = 'md',
  dot = false,
  className,
  children,
  ...rest
}: Props) => {
  return (
    <span className={cx('badge', `badge--${variant}`, `badge--${size}`, className)} {...rest}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
