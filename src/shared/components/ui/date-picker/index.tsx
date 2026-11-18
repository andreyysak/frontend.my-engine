import type { ComponentProps } from 'react'
import { CoreInput } from '@shared/components/ui/core-input'
import { CalendarIcon } from '@shared/components/ui/icons'
import { cx } from '@shared/utils/cx'
import './index.scss'

type Props = Omit<ComponentProps<typeof CoreInput>, 'type' | 'icon' | 'value' | 'onChange'> & {
  value: string
  onChange: (value: string) => void
}

export const DatePicker = ({ value, onChange, className, ...rest }: Props) => {
  return (
    <CoreInput
      {...rest}
      type="date"
      icon={<CalendarIcon />}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cx('date-picker', className)}
    />
  )
}
