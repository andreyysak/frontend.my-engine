import { useId } from 'react'
import type { ReactNode } from 'react'
import type { StatusVariant } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  value: number
  max?: number
  status?: 'auto' | StatusVariant
  size?: 'sm' | 'md' | 'lg'
  label?: ReactNode
  showValue?: boolean
  className?: string
  'aria-label'?: string
}

const resolveStatus = (ratio: number): StatusVariant => {
  if (ratio >= 100) return 'danger'
  if (ratio >= 70) return 'warning'
  return 'success'
}

export const ProgressBar = ({
  value,
  max = 100,
  status = 'auto',
  size = 'md',
  label,
  showValue = false,
  className,
  'aria-label': ariaLabel,
}: Props) => {
  const labelId = useId()
  const ratio = max > 0 ? (value / max) * 100 : 0
  const fill = Math.min(Math.max(ratio, 0), 100)
  const variant = status === 'auto' ? resolveStatus(ratio) : status

  return (
    <div className={cx('progress-bar', `progress-bar--${size}`, className)}>
      {(label || showValue) && (
        <div className="progress-bar__header">
          {label && (
            <span id={labelId} className="progress-bar__label">
              {label}
            </span>
          )}
          {showValue && <span className="progress-bar__value">{Math.round(ratio)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(value, max)}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        className="progress-bar__track"
      >
        <div
          className={cx('progress-bar__fill', `progress-bar__fill--${variant}`)}
          style={{ width: `${fill}%` }}
        />
      </div>
    </div>
  )
}
