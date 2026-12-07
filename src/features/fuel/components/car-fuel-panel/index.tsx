import './index.scss'
import { useState } from 'react'
import type { FC } from 'react'
import { FuelFormModal } from '@/features/fuel/components/fuel-form-modal'
import { FuelLogTable } from '@/features/fuel/components/fuel-log-table'
import { useFuelRecords } from '@/features/fuel/queries/fuel.queries.ts'
import { CoreButton } from '@shared/components/ui/core-button'
import { ErrorState } from '@shared/components/ui/error-state'
import { PlusIcon } from '@shared/components/ui/icons.tsx'

interface Props {
  carId: string
}

export const CarFuelPanel: FC<Props> = ({ carId }) => {
  const { data, isLoading, isError, isFetching, refetch } = useFuelRecords(carId)
  const [isFormOpen, setFormOpen] = useState(false)

  return (
    <div className="car-fuel-panel">
      <CoreButton
        className="car-fuel-panel__add"
        variant="secondary"
        icon={<PlusIcon />}
        onClick={() => setFormOpen(true)}
      >
        Add refuel
      </CoreButton>
      {isError ? (
        <ErrorState
          title="Failed to load the fuel log"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : (
        <FuelLogTable records={data ?? []} loading={isLoading} />
      )}
      <FuelFormModal open={isFormOpen} onClose={() => setFormOpen(false)} carId={carId} />
    </div>
  )
}
