import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'size' | 'role'> & {
  label?: ReactNode
  description?: ReactNode
}

export const Switch = ({ label, description, disabled = false, className, ...rest }: Props) => {
  return (
    <label className={cx('switch', disabled && 'switch--disabled', className)}>
      <input
        type="checkbox"
        role="switch"
        className="switch__input"
        disabled={disabled}
        {...rest}
      />
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      {(label || description) && (
        <span className="switch__text">
          {label && <span className="switch__label">{label}</span>}
          {description && <span className="switch__description">{description}</span>}
        </span>
      )}
    </label>
  )
}
