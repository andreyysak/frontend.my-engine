import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import type { ControlSize } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

type IconButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

type Props = Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'aria-label'> & {
  'aria-label': string
  icon: ReactNode
  variant?: IconButtonVariant
  size?: ControlSize
  loading?: boolean
}

export const IconButton = ({
  icon,
  variant = 'ghost',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className,
  ...rest
}: Props) => {
  return (
    <button
      type={type}
      className={cx(
        'icon-button',
        `icon-button--${variant}`,
        `icon-button--${size}`,
        loading && 'icon-button--loading',
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="icon-button__spinner" aria-hidden="true" />}
      <span className="icon-button__icon" aria-hidden="true">
        {icon}
      </span>
    </button>
  )
}
