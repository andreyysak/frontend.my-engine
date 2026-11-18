import { useId, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import './index.scss'

export type TabItem<T extends string> = {
  value: T
  label: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
}

type Props<T extends string> = {
  items: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  variant?: 'underline' | 'pill'
  children?: ReactNode
  className?: string
  'aria-label'?: string
}

export const Tabs = <T extends string>({
  items,
  value,
  onChange,
  variant = 'underline',
  children,
  className,
  'aria-label': ariaLabel,
}: Props<T>) => {
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = items.findIndex((item) => item.value === value)

  const tabId = (tab: T) => `${baseId}-tab-${tab}`
  const panelId = `${baseId}-panel`

  const select = (index: number) => {
    onChange(items[index].value)
    tabRefs.current[index]?.focus()
  }

  const move = (from: number, direction: 1 | -1) => {
    const total = items.length
    for (let step = 1; step <= total; step += 1) {
      const index = (from + direction * step + total * step) % total
      if (!items[index].disabled) {
        select(index)
        return
      }
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = Math.max(activeIndex, 0)
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        move(from, 1)
        break
      case 'ArrowLeft':
        event.preventDefault()
        move(from, -1)
        break
      case 'Home':
        event.preventDefault()
        move(-1, 1)
        break
      case 'End':
        event.preventDefault()
        move(items.length, -1)
        break
    }
  }

  return (
    <div className={cx('tabs', `tabs--${variant}`, className)}>
      <div role="tablist" aria-label={ariaLabel} className="tabs__list" onKeyDown={onKeyDown}>
        {items.map((item, index) => {
          const selected = index === activeIndex
          return (
            <button
              key={item.value}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={tabId(item.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected || (activeIndex < 0 && index === 0) ? 0 : -1}
              disabled={item.disabled}
              className={cx('tabs__tab', selected && 'tabs__tab--active')}
              onClick={() => onChange(item.value)}
            >
              {item.icon && <span className="tabs__icon">{item.icon}</span>}
              <span className="tabs__label">{item.label}</span>
              {item.badge && <span className="tabs__badge">{item.badge}</span>}
            </button>
          )
        })}
      </div>
      {children !== undefined && (
        <div
          id={panelId}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={activeIndex >= 0 ? tabId(value) : undefined}
          className="tabs__panel"
        >
          {children}
        </div>
      )}
    </div>
  )
}
