import { useMemo } from 'react'
import type { FC } from 'react'
import { LIQUID_FUEL_LABELS } from '@shared/types'
import { formatDate, formatNumber, formatShortDate } from '@shared/utils/format.ts'
import type { FuelRecord } from '@/features/fuel/queries/fuel.queries.ts'
import { getPriceSeries } from '@/features/fuel/model/fuel-stats.ts'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { LineChart } from '@shared/components/ui/line-chart'
import { CoinsIcon } from '@shared/components/ui/icons.tsx'

const formatPrice = (value: number) => `${formatNumber(value, 2)} ₴/L`

interface Props {
  records: FuelRecord[]
}

export const FuelPriceChart: FC<Props> = ({ records }) => {
  const { fuel, logs } = useMemo(() => getPriceSeries(records), [records])

  const data = logs.map((log) => ({
    key: log.id,
    label: formatShortDate(log.date),
    hint: [formatDate(log.date), log.station].filter(Boolean).join(' · '),
    value: log.pricePerLiter,
  }))

  return (
    <Card
      className="fuel-price-chart"
      title="Fuel price"
      description={fuel ? `${LIQUID_FUEL_LABELS[fuel]}, ₴ per liter` : '₴ per liter'}
    >
      {data.length < 2 ? (
        <EmptyState
          size="sm"
          icon={<CoinsIcon />}
          title="Not enough data"
          description="Log at least two refuels to see how the price changes"
        />
      ) : (
        <LineChart
          data={data}
          color="purple"
          formatValue={formatPrice}
          formatTick={(value) => formatNumber(value, 1)}
          aria-label="Fuel price by refuel"
        />
      )}
    </Card>
  )
}
