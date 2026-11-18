import { useRef } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

export type SegmentedOption<T extends string> = {
  value: T
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

type Props<T extends string> = {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  fullWidth?: boolean
  className?: string
  'aria-label'?: string
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  className,
  'aria-label': ariaLabel,
}: Props<T>) => {
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = options.findIndex((option) => option.value === value)

  const select = (index: number) => {
    onChange(options[index].value)
    optionRefs.current[index]?.focus()
  }

  const move = (from: number, direction: 1 | -1) => {
    const total = options.length
    for (let step = 1; step <= total; step += 1) {
      const index = (from + direction * step + total * step) % total
      if (!options[index].disabled) {
        select(index)
        return
      }
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = Math.max(activeIndex, 0)
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        move(from, 1)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        move(from, -1)
        break
      case 'Home':
        event.preventDefault()
        move(-1, 1)
        break
      case 'End':
        event.preventDefault()
        move(options.length, -1)
        break
    }
  }

  const style = {
    '--segments': options.length,
    '--index': Math.max(activeIndex, 0),
  } as CSSProperties

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx(
        'segmented-control',
        `segmented-control--${size}`,
        fullWidth && 'segmented-control--full',
        activeIndex < 0 && 'segmented-control--empty',
        className,
      )}
      style={style}
      onKeyDown={onKeyDown}
    >
      <span className="segmented-control__thumb" aria-hidden="true" />
      {options.map((option, index) => {
        const checked = index === activeIndex
        return (
          <button
            key={option.value}
            ref={(node) => {
              optionRefs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (activeIndex < 0 && index === 0) ? 0 : -1}
            disabled={option.disabled}
            className={cx(
              'segmented-control__option',
              checked && 'segmented-control__option--active',
            )}
            onClick={() => onChange(option.value)}
          >
            {option.icon && <span className="segmented-control__icon">{option.icon}</span>}
            <span className="segmented-control__label">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
