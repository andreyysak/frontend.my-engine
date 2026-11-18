import type { ReactNode } from 'react'
import type { StatusVariant } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { CloseIcon } from '@shared/components/ui/icons'
import './index.scss'

type Props = {
  children: ReactNode
  variant?: StatusVariant
  icon?: ReactNode
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
  onRemove?: () => void
  removeLabel?: string
  className?: string
}

export const Chip = ({
  children,
  variant = 'neutral',
  icon,
  selected = false,
  disabled = false,
  onClick,
  onRemove,
  removeLabel = 'Remove',
  className,
}: Props) => {
  const content = (
    <>
      {icon && <span className="chip__icon">{icon}</span>}
      <span className="chip__label">{children}</span>
    </>
  )

  return (
    <span
      className={cx(
        'chip',
        `chip--${variant}`,
        selected && 'chip--selected',
        disabled && 'chip--disabled',
        onClick && 'chip--clickable',
        className,
      )}
    >
      {onClick ? (
        <button
          type="button"
          className="chip__main"
          disabled={disabled}
          aria-pressed={selected}
          onClick={onClick}
        >
          {content}
        </button>
      ) : (
        <span className="chip__main">{content}</span>
      )}
      {onRemove && (
        <button
          type="button"
          className="chip__remove"
          disabled={disabled}
          aria-label={removeLabel}
          onClick={onRemove}
        >
          <CloseIcon />
        </button>
      )}
    </span>
  )
}
