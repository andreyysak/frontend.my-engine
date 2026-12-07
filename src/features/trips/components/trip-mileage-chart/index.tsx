import { useMemo } from 'react'
import type { FC } from 'react'
import type { Trip } from '@shared/types'
import {
  convertDistance,
  formatNumber,
  formatShortDate,
  getDistanceUnit,
  toIsoDate,
} from '@shared/utils/format.ts'
import { getLocaleFirstDay, getWeeklyDistance } from '@/features/trips/model/trip-stats.ts'
import { BarChart } from '@shared/components/ui/bar-chart'
import { Card } from '@shared/components/ui/card'
import { EmptyState } from '@shared/components/ui/empty-state'
import { RoadIcon } from '@shared/components/ui/icons.tsx'

const WEEKS = 12

interface Props {
  trips: Trip[]
}

export const TripMileageChart: FC<Props> = ({ trips }) => {
  const weeks = useMemo(
    () => getWeeklyDistance(trips, toIsoDate(), WEEKS, getLocaleFirstDay('uk-UA')),
    [trips],
  )
  const hasData = weeks.some((week) => week.distance > 0)

  const data = weeks.map((week, index) => ({
    key: week.start,
    label: formatShortDate(week.start),
    hint: `${formatShortDate(week.start)} – ${formatShortDate(week.end)}${index === weeks.length - 1 ? ' (this week)' : ''}`,
    value: Math.round(convertDistance(week.distance)),
  }))

  return (
    <Card title="Mileage by week" description={`Last ${WEEKS} weeks, ${getDistanceUnit()}`}>
      {hasData ? (
        <BarChart
          data={data}
          color="blue"
          activeKey={data[data.length - 1]?.key}
          compactCount={6}
          formatValue={(value) => `${formatNumber(value)} ${getDistanceUnit()}`}
          formatTick={(value) => formatNumber(value)}
          aria-label="Mileage by week"
        />
      ) : (
        <EmptyState
          size="sm"
          icon={<RoadIcon />}
          title="No trips in the last weeks"
          description="Trips you add will show up here"
        />
      )}
    </Card>
  )
}
