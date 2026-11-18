import { useEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import { CheckIcon } from '@shared/components/ui/icons'
import './index.scss'

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'size'> & {
  label?: ReactNode
  description?: ReactNode
  indeterminate?: boolean
  error?: boolean
}

export const Checkbox = ({
  label,
  description,
  indeterminate = false,
  error = false,
  disabled = false,
  className,
  ...rest
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label
      className={cx(
        'checkbox',
        error && 'checkbox--error',
        disabled && 'checkbox--disabled',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="checkbox"
        className="checkbox__input"
        disabled={disabled}
        aria-invalid={error || undefined}
        {...rest}
      />
      <span className="checkbox__box" aria-hidden="true">
        <span className="checkbox__check">
          <CheckIcon />
        </span>
        <span className="checkbox__dash" />
      </span>
      {(label || description) && (
        <span className="checkbox__text">
          {label && <span className="checkbox__label">{label}</span>}
          {description && <span className="checkbox__description">{description}</span>}
        </span>
      )}
    </label>
  )
}
