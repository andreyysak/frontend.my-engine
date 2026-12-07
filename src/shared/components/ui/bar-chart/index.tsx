import type { CSSProperties } from 'react'
import type { PaletteColor } from '@shared/types'
import { cx } from '@shared/utils/cx'
import './index.scss'

export type BarChartItem = {
  key: string
  label: string
  value: number
  hint?: string
}

type Props = {
  data: BarChartItem[]
  formatValue?: (value: number) => string
  formatTick?: (value: number) => string
  color?: PaletteColor
  activeKey?: string
  height?: number
  ticks?: number
  compactCount?: number
  className?: string
  'aria-label'?: string
}

const STEP_MULTIPLIERS = [1, 2, 2.5, 5, 10]

const getNiceStep = (max: number, ticks: number) => {
  if (max <= 0) return 1
  const raw = max / ticks
  const power = 10 ** Math.floor(Math.log10(raw))
  return STEP_MULTIPLIERS.map((multiplier) => multiplier * power).find((step) => step >= raw) ?? raw
}

const defaultFormat = (value: number) => value.toLocaleString('uk-UA')

export const BarChart = ({
  data,
  formatValue = defaultFormat,
  formatTick = defaultFormat,
  color = 'blue',
  activeKey,
  height = 200,
  ticks = 4,
  compactCount,
  className,
  'aria-label': ariaLabel,
}: Props) => {
  const max = Math.max(0, ...data.map((item) => item.value))
  const step = getNiceStep(max, ticks)
  const top = step * ticks
  const tickValues = Array.from({ length: ticks + 1 }, (_, index) => step * (ticks - index))
  const style = { '--bar-chart-height': `${height}px` } as CSSProperties

  return (
    <div className={cx('bar-chart', `bar-chart--${color}`, className)} style={style}>
      <div className="bar-chart__axis" aria-hidden="true">
        {tickValues.map((value) => (
          <span key={value} className="bar-chart__tick">
            {formatTick(value)}
          </span>
        ))}
      </div>
      <div className="bar-chart__plot">
        <div className="bar-chart__grid" aria-hidden="true">
          {tickValues.map((value) => (
            <span key={value} className="bar-chart__line" />
          ))}
        </div>
        <ul className="bar-chart__bars" aria-label={ariaLabel}>
          {data.map((item, index) => {
            const isSecondary = compactCount !== undefined && index < data.length - compactCount

            return (
              <li
                key={item.key}
                className={cx(
                  'bar-chart__column',
                  item.key === activeKey && 'bar-chart__column--active',
                  isSecondary && 'bar-chart__column--secondary',
                )}
                tabIndex={0}
                aria-label={`${item.hint ?? item.label}: ${formatValue(item.value)}`}
              >
                <span className="bar-chart__track">
                  <span className="bar-chart__tooltip" aria-hidden="true">
                    <span className="bar-chart__tooltip-label">{item.hint ?? item.label}</span>
                    <span className="bar-chart__tooltip-value">{formatValue(item.value)}</span>
                  </span>
                  <span
                    className="bar-chart__bar"
                    style={{ height: `${top > 0 ? (item.value / top) * 100 : 0}%` }}
                  />
                </span>
                <span className="bar-chart__label" aria-hidden="true">
                  {item.label}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
