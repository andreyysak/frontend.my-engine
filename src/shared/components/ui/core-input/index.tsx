import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import './index.scss'

type InputSize = 'sm' | 'md' | 'lg'

type Props = Omit<ComponentPropsWithRef<'input'>, 'size'> & {
  size?: InputSize
  icon?: ReactNode
  suffix?: ReactNode
  hint?: ReactNode
  error?: boolean | string
  rounded?: boolean
}

export const CoreInput = ({
  size = 'md',
  icon,
  suffix,
  hint,
  error,
  rounded = false,
  disabled = false,
  type = 'text',
  id,
  className,
  'aria-describedby': describedBy,
  ...rest
}: Props) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`

  const invalid = Boolean(error)
  const message = typeof error === 'string' && error ? error : hint
  const hasMessage = Boolean(message)

  const classes = [
    'core-input',
    `core-input--${size}`,
    rounded && 'core-input--rounded',
    invalid && 'core-input--error',
    disabled && 'core-input--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const describedByIds = [describedBy, hasMessage && messageId].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <div className="core-input__control">
        {icon && (
          <span className="core-input__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          type={type}
          className="core-input__field"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedByIds || undefined}
          {...rest}
        />
        {suffix && <span className="core-input__suffix">{suffix}</span>}
      </div>
      {hasMessage && (
        <p
          id={messageId}
          className="core-input__message"
          role={invalid && typeof error === 'string' ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}
