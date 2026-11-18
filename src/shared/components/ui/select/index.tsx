import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { ControlSize } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { useOutsideClick } from '@shared/hooks/use-outside-click'
import { CheckIcon, ChevronDownIcon } from '@shared/components/ui/icons'
import './index.scss'

export type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

type Props = {
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  size?: ControlSize
  disabled?: boolean
  error?: boolean
  id?: string
  className?: string
  'aria-label'?: string
  'aria-describedby'?: string
}

const nextEnabled = (options: SelectOption[], from: number, direction: 1 | -1) => {
  const total = options.length
  for (let step = 1; step <= total; step += 1) {
    const index = (from + direction * step + total * step) % total
    if (!options[index].disabled) return index
  }
  return from
}

const edgeEnabled = (options: SelectOption[], direction: 1 | -1) =>
  nextEnabled(options, direction === 1 ? -1 : options.length, direction)

export const Select = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  size = 'md',
  disabled = false,
  error = false,
  id,
  className,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
}: Props) => {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listId = `${triggerId}-listbox`
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = options[selectedIndex]

  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(rootRef, close, open)

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const openList = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : edgeEnabled(options, 1))
    setOpen(true)
  }

  const commit = (index: number) => {
    const option = options[index]
    if (!option || option.disabled) return
    onChange(option.value)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (open) setActiveIndex((index) => nextEnabled(options, index, 1))
        else openList()
        break
      case 'ArrowUp':
        event.preventDefault()
        if (open) setActiveIndex((index) => nextEnabled(options, index, -1))
        else openList()
        break
      case 'Home':
        if (open) {
          event.preventDefault()
          setActiveIndex(edgeEnabled(options, 1))
        }
        break
      case 'End':
        if (open) {
          event.preventDefault()
          setActiveIndex(edgeEnabled(options, -1))
        }
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (open) commit(activeIndex)
        else openList()
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          close()
        }
        break
      case 'Tab':
        close()
        break
    }
  }

  return (
    <div
      ref={rootRef}
      className={cx(
        'select',
        `select--${size}`,
        open && 'select--open',
        error && 'select--error',
        disabled && 'select--disabled',
        className,
      )}
    >
      <button
        type="button"
        id={triggerId}
        role="combobox"
        className="select__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={error || undefined}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={cx('select__value', !selected && 'select__value--placeholder')}>
          {selected ? selected.label : placeholder}
        </span>
        <span className="select__chevron" aria-hidden="true">
          <ChevronDownIcon />
        </span>
      </button>

      {open && (
        <ul ref={listRef} id={listId} role="listbox" className="select__list" tabIndex={-1}>
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              aria-disabled={option.disabled || undefined}
              data-active={index === activeIndex}
              className={cx(
                'select__option',
                index === selectedIndex && 'select__option--selected',
                index === activeIndex && 'select__option--active',
                option.disabled && 'select__option--disabled',
              )}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => !option.disabled && setActiveIndex(index)}
              onClick={() => commit(index)}
            >
              <span className="select__option-label">{option.label}</span>
              {index === selectedIndex && (
                <span className="select__option-check" aria-hidden="true">
                  <CheckIcon />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
