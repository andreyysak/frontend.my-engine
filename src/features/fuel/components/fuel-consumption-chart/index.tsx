import { useMemo } from 'react'
import type { FC } from 'react'
import {
  convertConsumption,
  formatDate,
  formatDistance,
  formatNumber,
  formatShortDate,
  getConsumptionLabel,
} from '@shared/utils/format.ts'
import type { FuelRecord } from '@/features/fuel/queries/fuel.queries.ts'
import { getConsumptionSegments } from '@/features/fuel/model/fuel-stats.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { LineChart } from '@shared/components/ui/line-chart'
import { GaugeIcon } from '@shared/components/ui/icons.tsx'

interface Props {
  records: FuelRecord[]
}

export const FuelConsumptionChart: FC<Props> = ({ records }) => {
  const segments = useMemo(() => getConsumptionSegments(records), [records])
  const carIds = new Set(segments.map((segment) => segment.log.carId))
  const isMixed = carIds.size > 1

  const data = segments.map((segment) => ({
    key: segment.log.id,
    label: formatShortDate(segment.log.date),
    hint: `${formatDate(segment.log.date)} · ${formatDistance(segment.distance)}`,
    value: Math.round(convertConsumption(segment.consumption) * 10) / 10,
  }))

  return (
    <Card
      className="fuel-consumption-chart"
      title="Consumption"
      description={`${getConsumptionLabel()} between full tanks`}
    >
      {isMixed ? (
        <EmptyState
          size="sm"
          icon={<GaugeIcon />}
          title="Choose one car"
          description="Consumption is shown for a single car"
        />
      ) : data.length < 2 ? (
        <EmptyState
          size="sm"
          icon={<GaugeIcon />}
          title="Not enough data"
          description="Log at least three full-tank refuels to see the trend"
        />
      ) : (
        <LineChart
          data={data}
          color="green"
          formatValue={(value) => `${formatNumber(value, 1)} ${getConsumptionLabel()}`}
          formatTick={(value) => formatNumber(value, 1)}
          aria-label="Fuel consumption by refuel"
        />
      )}
    </Card>
  )
}
