import './index.scss'
import type { Kpi } from '@shared/types'
import type { FC } from 'react'
import { KPI_ICONS } from '@/features/analytics/constants/kpi-icons.ts'

interface Props {
  data: Kpi
}

export const AnalyticsKpi: FC<Props> = ({ data }) => {
  const Icon = KPI_ICONS[data.iconKey]

  return (
    <div className="analytics-kpi">
      <div className={`analytics-kpi__icon analytics-kpi__icon--${data.color}`}>
        <Icon />
      </div>
      <div className="analytics-kpi__main">
        <span className="analytics-kpi__value">
          {data.value.toLocaleString('uk-UA')}
          <span className="analytics-kpi__unit">{data.unit}</span>
        </span>
        <span className="analytics-kpi__title">{data.title}</span>
      </div>
    </div>
  )
}
