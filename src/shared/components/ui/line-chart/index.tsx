import type { CSSProperties } from 'react'
import type { PaletteColor } from '@shared/types'
import { getValueScale } from '@shared/utils/chart-scale.ts'
import { cx } from '@shared/utils/cx'
import './index.scss'

export type LineChartPoint = {
  key: string
  label: string
  value: number
  hint?: string
}

type Props = {
  data: LineChartPoint[]
  formatValue?: (value: number) => string
  formatTick?: (value: number) => string
  color?: PaletteColor
  height?: number
  ticks?: number
  maxLabels?: number
  className?: string
  'aria-label'?: string
}

const defaultFormat = (value: number) => value.toLocaleString('uk-UA')

const getLabelIndexes = (count: number, maxLabels: number) => {
  if (count <= maxLabels) return new Set(Array.from({ length: count }, (_, index) => index))
  const step = (count - 1) / (maxLabels - 1)
  return new Set(Array.from({ length: maxLabels }, (_, index) => Math.round(index * step)))
}

export const LineChart = ({
  data,
  formatValue = defaultFormat,
  formatTick = defaultFormat,
  color = 'blue',
  height = 200,
  ticks = 4,
  maxLabels = 4,
  className,
  'aria-label': ariaLabel,
}: Props) => {
  const scale = getValueScale(
    data.map((point) => point.value),
    ticks,
  )
  const range = scale.max - scale.min || 1
  const points = data.map((point, index) => ({
    ...point,
    x: data.length === 1 ? 50 : (index / (data.length - 1)) * 100,
    y: ((point.value - scale.min) / range) * 100,
  }))
  const path = points
    .map((point, index) => `${index ? 'L' : 'M'}${point.x},${100 - point.y}`)
    .join(' ')
  const area = points.length > 1 ? `${path} L100,100 L0,100 Z` : ''
  const labels = getLabelIndexes(points.length, maxLabels)
  const style = { '--line-chart-height': `${height}px` } as CSSProperties

  return (
    <div className={cx('line-chart', `line-chart--${color}`, className)} style={style}>
      <div className="line-chart__axis" aria-hidden="true">
        {scale.ticks.map((value) => (
          <span key={value} className="line-chart__tick">
            {formatTick(value)}
          </span>
        ))}
      </div>
      <div className="line-chart__body">
        <div className="line-chart__plot">
          <div className="line-chart__grid" aria-hidden="true">
            {scale.ticks.map((value) => (
              <span key={value} className="line-chart__line" />
            ))}
          </div>
          <svg
            className="line-chart__svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {area && <path className="line-chart__area" d={area} />}
            <path className="line-chart__path" d={path} vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="line-chart__points" aria-label={ariaLabel}>
            {points.map((point, index) => (
              <li
                key={point.key}
                className={cx(
                  'line-chart__point',
                  index === 0 && 'line-chart__point--first',
                  index === points.length - 1 && index > 0 && 'line-chart__point--last',
                )}
                style={{ left: `${point.x}%`, bottom: `${point.y}%` }}
                tabIndex={0}
                aria-label={`${point.hint ?? point.label}: ${formatValue(point.value)}`}
              >
                <span className="line-chart__tooltip" aria-hidden="true">
                  <span className="line-chart__tooltip-label">{point.hint ?? point.label}</span>
                  <span className="line-chart__tooltip-value">{formatValue(point.value)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="line-chart__labels" aria-hidden="true">
          {points.map(
            (point, index) =>
              labels.has(index) && (
                <span
                  key={point.key}
                  className={cx(
                    'line-chart__label',
                    index === 0 && points.length > 1 && 'line-chart__label--first',
                    index === points.length - 1 && index > 0 && 'line-chart__label--last',
                  )}
                  style={{ left: `${point.x}%` }}
                >
                  {point.label}
                </span>
              ),
          )}
        </div>
      </div>
    </div>
  )
}
