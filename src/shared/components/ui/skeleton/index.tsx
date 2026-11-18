import type { CSSProperties } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  variant?: 'text' | 'rect' | 'circle' | 'card' | 'row'
  width?: string | number
  height?: string | number
  lines?: number
  className?: string
}

const Block = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <span className={cx('skeleton__block', className)} style={style} />
)

export const Skeleton = ({ variant = 'rect', width, height, lines = 1, className }: Props) => {
  const style: CSSProperties = { width, height }

  if (variant === 'text') {
    return (
      <span className={cx('skeleton', 'skeleton--text', className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, index) => (
          <Block
            key={index}
            style={{ width: index === lines - 1 && lines > 1 ? '60%' : width, height }}
          />
        ))}
      </span>
    )
  }

  if (variant === 'card') {
    return (
      <span className={cx('skeleton', 'skeleton--card', className)} aria-hidden="true">
        <Block className="skeleton__media" />
        <Block className="skeleton__line" style={{ width: '70%' }} />
        <Block className="skeleton__line" style={{ width: '45%' }} />
      </span>
    )
  }

  if (variant === 'row') {
    return (
      <span className={cx('skeleton', 'skeleton--row', className)} aria-hidden="true">
        <Block className="skeleton__avatar" />
        <span className="skeleton__lines">
          <Block className="skeleton__line" style={{ width: '55%' }} />
          <Block className="skeleton__line" style={{ width: '35%' }} />
        </span>
      </span>
    )
  }

  return (
    <span className={cx('skeleton', `skeleton--${variant}`, className)} aria-hidden="true">
      <Block style={style} />
    </span>
  )
}
