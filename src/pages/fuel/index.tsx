import './index.scss'
import { FuelLogTable, useFuelRecords } from '@/features/fuel'
import { PageHeader } from '@shared/components/ui/page-header'

export const FuelPage = () => {
  const { data: records, isLoading, isError, isPlaceholderData } = useFuelRecords('all')

  return (
    <section className="fuel">
      <PageHeader title="Fuel" description="Refuels, charging and consumption" />
      {isError ? (
        <p className="fuel__error">Failed to load the fuel log</p>
      ) : (
        <FuelLogTable
          records={records ?? []}
          loading={isLoading}
          stale={isPlaceholderData}
          showCar
        />
      )}
    </section>
  )
}
