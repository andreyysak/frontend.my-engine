import './index.scss'
import { formatDistance } from '@shared/utils/format.ts'
import type { FC, ReactNode } from 'react'
import type { Car } from '@shared/types'
import {
  CAR_TYPE_LABELS,
  DRIVE_LABELS,
  GEARBOX_LABELS,
  POWERTRAIN_LABELS,
  hasCombustionEngine,
  hasTractionBattery,
} from '@shared/types'
import { hasDriveChoice } from '@/features/garage/model/car-form.ts'
import { ListGroup, ListItem } from '@shared/components/ui/list-item'

const EMPTY = '—'

const formatValue = (value: number | undefined, unit: string, digits = 0) =>
  value === undefined
    ? EMPTY
    : `${value.toLocaleString('uk-UA', { maximumFractionDigits: digits })} ${unit}`

const formatVin = (vin?: string) =>
  vin ? `${vin.slice(0, 3)} ${vin.slice(3, 9)} ${vin.slice(9)}`.trim() : EMPTY

interface SpecRow {
  key: string
  title: string
  value: ReactNode
}

const getRows = (car: Car): SpecRow[] => {
  const { powertrain } = car.engine
  const rows: SpecRow[] = [
    { key: 'type', title: 'Type', value: CAR_TYPE_LABELS[car.type] },
    { key: 'year', title: 'Year', value: car.year },
    { key: 'mileage', title: 'Mileage', value: formatDistance(car.mileage) },
    { key: 'powertrain', title: 'Powertrain', value: POWERTRAIN_LABELS[powertrain] },
  ]

  if (hasCombustionEngine(powertrain)) {
    rows.push({
      key: 'volume',
      title: 'Engine volume',
      value: formatValue(car.engine.volume, 'L', 1),
    })
  }

  rows.push({ key: 'power', title: 'Power', value: formatValue(car.engine.power, 'hp') })

  if (hasTractionBattery(powertrain)) {
    rows.push(
      {
        key: 'capacity',
        title: 'Battery capacity',
        value: formatValue(car.battery?.capacity, 'kWh', 1),
      },
      {
        key: 'range',
        title: 'Electric range',
        value: car.battery?.range === undefined ? EMPTY : formatDistance(car.battery.range),
      },
    )
  }

  rows.push({ key: 'gearbox', title: 'Gearbox', value: GEARBOX_LABELS[car.transmission.gearbox] })

  if (hasDriveChoice(car.type)) {
    rows.push({ key: 'drive', title: 'Drive', value: DRIVE_LABELS[car.transmission.drive] })
  }

  return rows
}

interface Props {
  car: Car
}

export const CarSpecs: FC<Props> = ({ car }) => {
  return (
    <div className="car-specs">
      <ListGroup title="Specifications">
        {getRows(car).map((row) => (
          <ListItem key={row.key} title={row.title} value={row.value} />
        ))}
      </ListGroup>
      <ListGroup title="Identification">
        <ListItem
          title="VIN"
          value={<span className="car-specs__vin">{formatVin(car.vin)}</span>}
        />
      </ListGroup>
    </div>
  )
}
