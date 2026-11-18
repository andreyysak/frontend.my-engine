import type { ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  orientation?: 'horizontal' | 'vertical'
  label?: ReactNode
  inset?: boolean
  className?: string
}

export const Divider = ({ orientation = 'horizontal', label, inset = false, className }: Props) => {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cx(
        'divider',
        `divider--${orientation}`,
        inset && 'divider--inset',
        Boolean(label) && 'divider--labeled',
        className,
      )}
    >
      {label && <span className="divider__label">{label}</span>}
    </div>
  )
}
