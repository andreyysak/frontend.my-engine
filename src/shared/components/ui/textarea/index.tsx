import { useId } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import type { ControlSize } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = ComponentPropsWithoutRef<'textarea'> & {
  size?: ControlSize
  hint?: ReactNode
  error?: boolean | string
  showCount?: boolean
}

export const Textarea = ({
  size = 'md',
  hint,
  error,
  showCount = false,
  disabled = false,
  rows = 3,
  id,
  className,
  value,
  maxLength,
  'aria-describedby': describedBy,
  ...rest
}: Props) => {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const messageId = `${textareaId}-message`

  const invalid = Boolean(error)
  const message = typeof error === 'string' && error ? error : hint
  const hasMessage = Boolean(message)
  const counter =
    showCount && maxLength && typeof value === 'string' ? `${value.length} / ${maxLength}` : null

  const describedByIds = [describedBy, hasMessage && messageId].filter(Boolean).join(' ')

  return (
    <div
      className={cx(
        'textarea',
        `textarea--${size}`,
        invalid && 'textarea--error',
        disabled && 'textarea--disabled',
        className,
      )}
    >
      <textarea
        id={textareaId}
        className="textarea__field"
        rows={rows}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedByIds || undefined}
        {...rest}
      />
      {(hasMessage || counter) && (
        <div className="textarea__footer">
          {hasMessage && (
            <p
              id={messageId}
              className="textarea__message"
              role={invalid && typeof error === 'string' ? 'alert' : undefined}
            >
              {message}
            </p>
          )}
          {counter && <span className="textarea__counter">{counter}</span>}
        </div>
      )}
    </div>
  )
}
