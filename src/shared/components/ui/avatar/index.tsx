import { useState } from 'react'
import type { ReactNode } from 'react'
import type { PaletteColor } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = {
  name?: string
  src?: string
  icon?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  color?: PaletteColor
  className?: string
}

const PALETTE: PaletteColor[] = ['blue', 'green', 'orange', 'cyan', 'red', 'purple', 'indigo']

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

const colorOf = (name: string): PaletteColor => {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return PALETTE[hash % PALETTE.length]
}

export const Avatar = ({ name = '', src, icon, size = 'md', color, className }: Props) => {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed
  const tone = color ?? (name ? colorOf(name) : 'gray')

  return (
    <span
      className={cx('avatar', `avatar--${size}`, !showImage && `avatar--${tone}`, className)}
      role="img"
      aria-label={name || 'Avatar'}
    >
      {showImage ? (
        <img className="avatar__image" src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span className="avatar__fallback" aria-hidden="true">
          {icon ?? initialsOf(name)}
        </span>
      )}
    </span>
  )
}
