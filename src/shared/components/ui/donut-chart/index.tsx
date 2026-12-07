import type { ReactNode } from 'react'
import type { PaletteColor } from '@shared/types'
import { cx } from '@shared/utils/cx'
import { getPercentages } from '@shared/utils/get-percentages.ts'
import './index.scss'

export type DonutChartSegment = {
  key: string
  label: string
  value: number
  color: PaletteColor
}

type Props = {
  segments: DonutChartSegment[]
  formatValue?: (value: number) => string
  center?: ReactNode
  size?: number
  thickness?: number
  className?: string
  'aria-label'?: string
}

const GAP = 0.6

const defaultFormat = (value: number) => value.toLocaleString('uk-UA')

export const DonutChart = ({
  segments,
  formatValue = defaultFormat,
  center,
  size = 160,
  thickness = 18,
  className,
  'aria-label': ariaLabel,
}: Props) => {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const percentages = getPercentages(segments.map((segment) => segment.value))
  const radius = (size - thickness) / 2
  const visible = segments.filter((segment) => segment.value > 0).length
  const gap = visible > 1 ? GAP : 0

  let offset = 0

  return (
    <div className={cx('donut-chart', className)}>
      <div className="donut-chart__figure" style={{ width: size, height: size }}>
        <svg
          className="donut-chart__svg"
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={ariaLabel}
        >
          <circle
            className="donut-chart__track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={thickness}
          />
          {total > 0 &&
            segments.map((segment) => {
              const share = (segment.value / total) * 100
              const dash = Math.max(share - gap, 0)
              const circle = (
                <circle
                  key={segment.key}
                  className={cx('donut-chart__segment', `donut-chart__segment--${segment.color}`)}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  strokeWidth={thickness}
                  pathLength={100}
                  strokeDasharray={`${dash} ${100 - dash}`}
                  strokeDashoffset={-offset}
                />
              )
              offset += share
              return share > 0 ? circle : null
            })}
        </svg>
        {center && <div className="donut-chart__center">{center}</div>}
      </div>
      <ul className="donut-chart__legend">
        {segments.map((segment, index) => (
          <li key={segment.key} className="donut-chart__item">
            <span
              className={cx('donut-chart__dot', `donut-chart__dot--${segment.color}`)}
              aria-hidden="true"
            />
            <span className="donut-chart__label">{segment.label}</span>
            <span className="donut-chart__value">{formatValue(segment.value)}</span>
            <span className="donut-chart__percent">{percentages[index]}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
