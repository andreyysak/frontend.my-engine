import './index.scss'
import type { Kpi } from '@shared/types'
import type { FC } from 'react'
import { KPI_ICONS } from '@/features/analytics/constants/kpi-icons.ts'
import { getTrend } from '@/features/analytics/utils/get-trend.ts'
import { Badge } from '@shared/components/ui/badge'
import { ArrowDownIcon, ArrowUpIcon } from '@shared/components/ui/icons.tsx'

const formatChange = (change: number) =>
  `${Math.abs(change).toLocaleString('uk-UA', { maximumFractionDigits: 1 })}%`

interface Props {
  data: Kpi
}

export const AnalyticsKpi: FC<Props> = ({ data }) => {
  const Icon = KPI_ICONS[data.iconKey]
  const trend = getTrend(data.change, data.goodDirection)
  const isUp = data.change > 0

  return (
    <div className="analytics-kpi">
      <div className={`analytics-kpi__icon analytics-kpi__icon--${data.color}`}>
        <Icon />
      </div>
      <div className="analytics-kpi__main">
        <div className="analytics-kpi__row">
          <span className="analytics-kpi__value">
            {data.value.toLocaleString('uk-UA')}
            <span className="analytics-kpi__unit">{data.unit}</span>
          </span>
          {data.change !== 0 && (
            <Badge
              className="analytics-kpi__trend"
              variant={trend}
              size="sm"
              title={`${isUp ? 'Increased' : 'Decreased'} by ${formatChange(data.change)} vs previous period`}
            >
              {isUp ? <ArrowUpIcon /> : <ArrowDownIcon />}
              {formatChange(data.change)}
            </Badge>
          )}
        </div>
        <span className="analytics-kpi__title">{data.title}</span>
      </div>
    </div>
  )
}
