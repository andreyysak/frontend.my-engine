import { useId } from 'react'
import type { ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

export type FieldControl = {
  id: string
  error: boolean
  'aria-describedby'?: string
}

type Props = {
  label: ReactNode
  required?: boolean
  hint?: ReactNode
  error?: string
  htmlFor?: string
  className?: string
  children: ReactNode | ((control: FieldControl) => ReactNode)
}

export const FormField = ({
  label,
  required = false,
  hint,
  error,
  htmlFor,
  className,
  children,
}: Props) => {
  const generatedId = useId()
  const id = htmlFor ?? generatedId
  const messageId = `${id}-message`
  const message = error || hint

  const control: FieldControl = {
    id,
    error: Boolean(error),
    'aria-describedby': message ? messageId : undefined,
  }

  return (
    <div className={cx('form-field', error && 'form-field--error', className)}>
      <label className="form-field__label" htmlFor={id}>
        {label}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {typeof children === 'function' ? children(control) : children}
      {message && (
        <p id={messageId} className="form-field__message" role={error ? 'alert' : undefined}>
          {message}
        </p>
      )}
    </div>
  )
}
