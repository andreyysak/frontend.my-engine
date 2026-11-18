import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import './index.scss'

type ButtonSize = 'sm' | 'md' | 'lg'
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

type Props = ComponentPropsWithoutRef<'button'> & {
  size?: ButtonSize
  variant?: ButtonVariant
  icon?: ReactNode
  loading?: boolean
  fullWidth?: boolean
}

export const CoreButton = ({
  size = 'md',
  variant = 'primary',
  icon,
  loading = false,
  fullWidth = false,
  disabled = false,
  type = 'button',
  className,
  children,
  ...rest
}: Props) => {
  const classes = [
    'core-button',
    `core-button--${variant}`,
    `core-button--${size}`,
    loading && 'core-button--loading',
    fullWidth && 'core-button--full',
    !children && 'core-button--icon-only',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="core-button__spinner" aria-hidden="true" />}
      <span className="core-button__content">
        {icon && <span className="core-button__icon">{icon}</span>}
        {children && <span className="core-button__label">{children}</span>}
      </span>
    </button>
  )
}
