import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cx } from '@shared/utils/cx'
import { useOutsideClick } from '@shared/hooks/use-outside-click'
import { CoreButton } from '@shared/components/ui/core-button'
import { IconButton } from '@shared/components/ui/icon-button'
import { ChevronDownIcon, MoreIcon } from '@shared/components/ui/icons'
import './index.scss'

export type DropdownItem = {
  key: string
  label: string
  icon?: ReactNode
  danger?: boolean
  disabled?: boolean
  onSelect: () => void
}

type Props = {
  items: DropdownItem[]
  label?: string
  triggerLabel?: string
  align?: 'start' | 'end'
  className?: string
}

export const Dropdown = ({
  items,
  label,
  triggerLabel = 'Actions',
  align = 'end',
  className,
}: Props) => {
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [open, setOpen] = useState(false)

  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(rootRef, close, open)

  useEffect(() => {
    if (open) itemRefs.current.find((node) => node && !node.disabled)?.focus()
  }, [open])

  const focusTrigger = () => rootRef.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus()

  const moveFocus = (from: number, direction: 1 | -1) => {
    const total = items.length
    for (let step = 1; step <= total; step += 1) {
      const index = (from + direction * step + total * step) % total
      const node = itemRefs.current[index]
      if (node && !node.disabled) {
        node.focus()
        return
      }
    }
  }

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = itemRefs.current.findIndex((node) => node === document.activeElement)

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        moveFocus(current, 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        moveFocus(current, -1)
        break
      case 'Home':
        event.preventDefault()
        moveFocus(-1, 1)
        break
      case 'End':
        event.preventDefault()
        moveFocus(items.length, -1)
        break
      case 'Escape':
        event.preventDefault()
        close()
        focusTrigger()
        break
      case 'Tab':
        close()
        break
    }
  }

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' && !open) {
      event.preventDefault()
      setOpen(true)
    }
  }

  const triggerProps = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((value) => !value),
    onKeyDown: onTriggerKeyDown,
  }

  return (
    <div ref={rootRef} className={cx('dropdown', open && 'dropdown--open', className)}>
      {label ? (
        <CoreButton variant="secondary" icon={<ChevronDownIcon />} {...triggerProps}>
          {label}
        </CoreButton>
      ) : (
        <IconButton aria-label={triggerLabel} icon={<MoreIcon />} {...triggerProps} />
      )}

      {open && (
        <div
          id={menuId}
          role="menu"
          className={cx('dropdown__menu', `dropdown__menu--${align}`)}
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={item.key}
              ref={(node) => {
                itemRefs.current[index] = node
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              className={cx('dropdown__item', item.danger && 'dropdown__item--danger')}
              onClick={() => {
                close()
                focusTrigger()
                item.onSelect()
              }}
            >
              {item.icon && <span className="dropdown__icon">{item.icon}</span>}
              <span className="dropdown__label">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
